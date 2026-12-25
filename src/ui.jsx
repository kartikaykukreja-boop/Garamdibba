// Small pieces shared by server pages and browser components. Kept apart from site.jsx so the
// browser does not download page content just to draw a button.
import Link from 'next/link'
import { ArrowRight, MessageCircle, ShoppingBag, Utensils } from 'lucide-react'
import { CONTACT_PHONE_SHORT, whatsappHref } from './siteData.js'

export function BrandMark() {
  return (
    <span className="brand-mark" aria-label="Garam Dibba">
      <span>Garam</span>
      <Utensils aria-hidden="true" />
      <span>Dibba</span>
    </span>
  )
}

export function Eyebrow({ children, light = false }) {
  return <p className={light ? 'eyebrow eyebrow-light' : 'eyebrow'}>{children}</p>
}

// Small English line under a Hinglish headline.
export function Helper({ children }) {
  return <span className="english-helper" lang="en">{children}</span>
}

// Without a plan the button sends "MENU". With one it sends "MENU - <plan>" and carries the
// plan details that Tracking.jsx reports.
export function OrderButton({ className = '', plan, children }) {
  return (
    <a
      className={`button ${children ? '' : 'button-whatsapp'} ${className}`.replace(/\s+/g, ' ').trim()}
      href={whatsappHref(plan?.whatsapp)}
      target="_blank"
      rel="noreferrer"
      data-meal={plan?.meal}
      data-plan={plan?.term}
      data-value={plan?.total}
    >
      <MessageCircle size={20} aria-hidden="true" />
      {children ?? (
        <>
          <span>WhatsApp &apos;MENU&apos;</span>
          <span className="button-number"><span aria-hidden="true">·</span> {CONTACT_PHONE_SHORT}</span>
        </>
      )}
      {children && <ArrowRight size={18} aria-hidden="true" />}
    </a>
  )
}

// Opens online ordering. plan / bowl preselect that choice on the order page.
export function OrderOnlineButton({ className = '', plan, bowl, children = 'Order online' }) {
  const query = new URLSearchParams(Object.entries({ plan, bowl }).filter(([, v]) => v)).toString()
  return (
    <Link className={`button ${className}`.trim()} href={query ? `/order?${query}` : '/order'}>
      <ShoppingBag size={20} aria-hidden="true" />
      {children}
      <ArrowRight size={18} aria-hidden="true" />
    </Link>
  )
}

export function ButtonLink({ to, className = '', children }) {
  return (
    <Link className={`button ${className}`.trim()} href={to}>
      {children}
      <ArrowRight size={18} aria-hidden="true" />
    </Link>
  )
}
