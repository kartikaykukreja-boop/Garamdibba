// Customer notifications, sent after the page has replied. Server-only.
// The spec sends these on WhatsApp (WhatsApp Business API). Until a provider such as
// Meta Cloud API, AiSensy or Interakt is connected, messages are only logged here, and
// customers see the same information on their order page.
// To connect one: implement send() below with the provider's API and approved templates.

import { inBackground } from './background.js'
import { log } from './log.js'

const TEMPLATES = {
  order_confirmed: (d) => `Order confirmed ✅ ${d.meal} · first box ${d.firstDate}, ${d.slot}. ${d.credits} meal${d.credits === 1 ? '' : 's'} on your plan.`,
  on_the_way: (d) => `Your dibba is on the way 🛵 arriving ${d.slot}. Track: ${d.link}`,
  delivered: (d) => `Delivered${d.where ? ` (${d.where})` : ''} at ${d.time}. Box ${d.n} of ${d.total} delivered · ${d.left} left. Didn’t get it? ${d.link}`,
  skip_confirmed: (d) => `Skipped ${d.date}. Your credit is kept; your last box is now ${d.lastDate}.`,
  missed_delivery: (d) => `Sorry, we missed your delivery. Your make-up box comes on ${d.date}, ${d.slot}.`,
}

// Implement with the provider's API (use callService from resilience.js for the timeout).
// eslint-disable-next-line no-unused-vars
async function send(event, phone, text) {
  // Provider not connected yet. The message itself isn't logged: it names a customer's order.
  log.info('notification_not_sent', { notification: event, reason: 'no provider connected' })
}

export async function notify(event, { phone, ...data }) {
  const text = TEMPLATES[event]?.(data)
  if (text) await inBackground(`notify:${event}`, () => send(event, phone, text))
}
