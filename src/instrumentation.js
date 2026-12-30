// Runs once when the server starts. Tracing is on when a collector is set
// (OTEL_EXPORTER_OTLP_ENDPOINT) or on Vercel, which collects traces itself.
export async function register() {
  // Automatic fetch spans record full URLs, which here can hold an API key (Google Maps) or a
  // customer's search text and location. lib/resilience.js adds its own spans without the URL.
  process.env.NEXT_OTEL_FETCH_DISABLED = '1'
  if (!process.env.OTEL_EXPORTER_OTLP_ENDPOINT && !process.env.VERCEL) return
  const { registerOTel } = await import('@vercel/otel')
  registerOTel({ serviceName: 'garamdibba-web', instrumentations: [] })
}

// Every uncaught server error, with the route it happened on.
export async function onRequestError(error, request, context) {
  const { log } = await import('./lib/log.js')
  log.error('request_failed', {
    error,
    digest: error?.digest,
    method: request.method,
    path: request.path?.split('?')[0],
    route: context.routePath,
    kind: context.routeType,
  })
}
