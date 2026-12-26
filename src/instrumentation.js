// Every unhandled server error lands here: full details go to the server log only.
export async function onRequestError(error, request, context) {
  console.error('[unhandled]', {
    digest: error?.digest,
    message: error instanceof Error ? error.message : String(error),
    stack: error?.stack,
    method: request.method,
    path: request.path.split('?')[0],
    route: context.routePath,
  })
}
