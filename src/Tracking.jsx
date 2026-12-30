'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

// Pushes whatsapp_click, phone_call_click and plan_view to the GTM data layer.
// GTM turns them into GA4 events: see docs/tracking-setup.md.
const push = (event, details) => {
  window.dataLayer = window.dataLayer || []
  // Unused fields are cleared so one click never inherits the last click's plan.
  window.dataLayer.push({
    event,
    page_path: window.location.pathname,
    button_text: undefined,
    meal: undefined,
    plan: undefined,
    value: undefined,
    currency: undefined,
    ...details,
  })
}

export default function Tracking() {
  const pathname = usePathname()

  useEffect(() => {
    const onClick = (event) => {
      const link = event.target instanceof Element && event.target.closest('a[href]')
      if (!link) return
      const button_text = (link.innerText || link.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ')
      if (link.protocol === 'tel:') {
        push('phone_call_click', { button_text })
      } else if (link.hostname === 'wa.me' || link.hostname === 'api.whatsapp.com') {
        const { meal, plan, value } = link.dataset
        push('whatsapp_click', {
          button_text,
          ...(plan && { meal, plan, value: Number(value), currency: 'INR' }),
        })
      }
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [])

  useEffect(() => {
    if (pathname !== '/meal-plans' && pathname !== '/dinner') return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return
          observer.unobserve(target)
          push('plan_view', { meal: target.dataset.cardMeal, plan: target.dataset.cardPlan })
        })
      },
      { threshold: 0.5 },
    )
    document.querySelectorAll('[data-card-plan]').forEach((card) => observer.observe(card))
    return () => observer.disconnect()
  }, [pathname])

  return null
}
