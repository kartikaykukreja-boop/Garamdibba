// Work the customer shouldn't wait for (notifications, audit log). Server-only.
// Runs after the response is sent; the platform keeps the function alive until it finishes.
// Not a durable queue: a job lost to a crash is not retried, so never put money or order
// changes here. Those stay in database transactions, with the Razorpay webhook as the retry.
import { after } from 'next/server'
import { log } from './log.js'

export async function inBackground(name, job) {
  const run = async () => {
    try {
      await job()
    } catch (error) {
      log.error('background_job_failed', { job: name, error })
    }
  }
  try {
    after(run)
  } catch {
    await run() // outside a request (scripts and tests)
  }
}
