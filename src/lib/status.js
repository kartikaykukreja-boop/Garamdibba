export const DELIVERY_STATUS = {
  scheduled: { label: 'Scheduled', tone: 'neutral' },
  preparing: { label: 'Being prepared', tone: 'warm' },
  out_for_delivery: { label: 'Out for delivery', tone: 'live' },
  delivered: { label: 'Delivered', tone: 'ok' },
  cancelled: { label: 'Cancelled', tone: 'muted' },
  skipped: { label: 'Skipped · credit kept', tone: 'muted' },
  missed: { label: 'Missed · make-up booked', tone: 'warm' },
  paused: { label: 'Paused', tone: 'muted' },
}

export const ORDER_STATUS = {
  pending_payment: { label: 'Awaiting payment', tone: 'muted' },
  confirmed: { label: 'Confirmed', tone: 'warm' },
  completed: { label: 'Completed', tone: 'ok' },
  cancelled: { label: 'Cancelled', tone: 'muted' },
}

export const KITCHEN_NEXT_STATUS = {
  scheduled: { value: 'preparing', label: 'Start prep' },
  preparing: { value: 'out_for_delivery', label: 'Mark as sent' },
  out_for_delivery: { value: 'delivered', label: 'Mark delivered' },
}

export const rupees = (n) => `₹${Number(n ?? 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`

// What happened to the money for an order, for the admin Orders list.
export function paymentStatus(order) {
  if (order.status === 'pending_payment') return { label: 'Not paid', tone: 'warm' }
  if (order.payment_method === 'company') {
    return order.status === 'cancelled'
      ? { label: 'Refunded to budget', tone: 'muted' }
      : { label: 'Paid · company', tone: 'ok' }
  }
  if (Number(order.refund_due) > 0) return { label: 'Refund due', tone: 'live' }
  return { label: 'Paid', tone: 'ok' }
}
