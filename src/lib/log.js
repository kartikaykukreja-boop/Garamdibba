// Structured logs: one JSON object per line, searchable by event name in Vercel → Logs.
// Server-only. Each line carries the trace id, so a log can be matched to its trace.
import { trace } from '@opentelemetry/api'

// Customer details never belong in logs, whatever a caller passes in.
const PRIVATE = /phone|email|details|name$|address|landmark|note|token|secret|signature|password|authorization|cookie|^lat$|^lng$|contact/i

function safe(value, depth = 0) {
  if (value instanceof Error) return { type: value.name, message: value.message, code: value.code, stack: value.stack }
  if (value == null || typeof value !== 'object') return value
  if (depth > 3) return '[deep]'
  if (Array.isArray(value)) return value.slice(0, 20).map((v) => safe(v, depth + 1))
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, PRIVATE.test(k) ? '[hidden]' : safe(v, depth + 1)]))
}

function write(level, event, fields = {}) {
  const span = trace.getActiveSpan()?.spanContext()
  const line = JSON.stringify({
    level,
    event,
    time: new Date().toISOString(),
    ...(span && { trace_id: span.traceId, span_id: span.spanId }),
    ...(process.env.VERCEL_GIT_COMMIT_SHA && { release: process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 7) }),
    ...safe(fields),
  })
  console[level](line)
}

export const log = {
  info: (event, fields) => write('info', event, fields),
  warn: (event, fields) => write('warn', event, fields),
  error: (event, fields) => write('error', event, fields),
}
