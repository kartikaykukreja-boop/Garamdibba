// Calls to other companies' servers (Razorpay, maps, Redis) with a time limit, a circuit
// breaker, a trace span and a duration log. Server-only.
//
// Circuit breaker: after FAILURES failed calls in a row to one service, further calls fail
// immediately for COOL_DOWN_MS instead of making every customer wait for a timeout. Then one
// trial call is let through; if it works, the service is used normally again.
// The breaker is a local optimisation for each server instance, so nothing depends on it being shared.
import { SpanStatusCode, trace } from '@opentelemetry/api'
import { log } from './log.js'

const FAILURES = 5
const COOL_DOWN_MS = 30000
const SLOW_MS = 1500
const circuits = new Map()

export class ServiceUnavailable extends Error {
  constructor(service) {
    super(`${service} is not responding; skipped to protect the site`)
    this.name = 'ServiceUnavailable'
    this.service = service
  }
}

function admit(service, now) {
  const c = circuits.get(service) ?? { failures: 0, openUntil: 0, trial: false }
  circuits.set(service, c)
  if (c.failures < FAILURES) return c
  if (now < c.openUntil || c.trial) throw new ServiceUnavailable(service)
  c.trial = true
  return c
}

/**
 * fetch() with a deadline that covers the response body too.
 * Returns { ok, status, data } with data parsed from JSON (null when it isn't JSON).
 * Throws on a network error, a timeout or an open circuit. A 4xx is an answer, not an outage.
 */
export async function callService(service, url, init = {}, { timeoutMs = 5000 } = {}) {
  const circuit = admit(service, Date.now())
  const started = performance.now()
  return trace.getTracer('garamdibba').startActiveSpan(`call ${service}`, async (span) => {
    let failed = true
    let status = 0
    try {
      const res = await fetch(url, { cache: 'no-store', ...init, signal: AbortSignal.timeout(timeoutMs) })
      status = res.status
      const text = await res.text()
      let data = null
      try {
        data = JSON.parse(text)
      } catch {
        // Not JSON (an error page, for example).
      }
      failed = status >= 500 || status === 429
      return { ok: res.ok, status, data }
    } catch (error) {
      span.recordException(error)
      throw error
    } finally {
      const ms = Math.round(performance.now() - started)
      circuit.trial = false
      circuit.failures = failed ? circuit.failures + 1 : 0
      if (circuit.failures >= FAILURES) {
        circuit.openUntil = Date.now() + COOL_DOWN_MS
        log.error('circuit_open', { service, failures: circuit.failures, cool_down_ms: COOL_DOWN_MS })
      }
      span.setAttributes({ 'service.called': service, 'http.response.status_code': status, 'duration_ms': ms })
      if (failed) {
        span.setStatus({ code: SpanStatusCode.ERROR })
        log.warn('service_failed', { service, status, ms })
      } else if (ms > SLOW_MS) log.warn('service_slow', { service, status, ms })
      span.end()
    }
  })
}

// For libraries that take their own fetch (Supabase): adds the time limit and keeps the caller's signal.
export function fetchWithTimeout(timeoutMs) {
  return (url, init = {}) => {
    const limit = AbortSignal.timeout(timeoutMs)
    return fetch(url, { ...init, signal: init.signal ? AbortSignal.any([init.signal, limit]) : limit })
  }
}

// For tests.
export const resetCircuits = () => circuits.clear()
