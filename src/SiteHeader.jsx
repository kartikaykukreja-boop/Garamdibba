'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowRight, LogIn, LogOut, Menu as MenuIcon, Phone, ShoppingBag, X } from 'lucide-react'
import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_SHORT, PHONE_HREF } from './siteData.js'
import { getBrowserClient } from './lib/supabase/browser.js'
import { BrandMark } from './ui.jsx'

const links = [
  { to: '/menu', label: 'Menu' },
  { to: '/dinner', label: 'Dinner' },
  { to: '/meal-plans', label: 'Meal plans' },
  { to: '/nutrition', label: 'Nutrition' },
  { to: '/tiffin-service-dehradun', label: 'Tiffin in Dehradun' },
  { to: '/tiffin-delivery-dehradun', label: 'Delivery' },
  { to: '/about', label: 'Our story' },
  { to: '/contact', label: 'Contact' },
  { to: '/orders', label: 'My orders' },
]

// Hides the bar until the visitor's next session. layout.jsx applies it before first paint.
function dismissAnnouncement() {
  document.documentElement.dataset.announcement = 'off'
  try {
    sessionStorage.setItem('announcement', 'off')
  } catch {
    // Storage is blocked: the bar just comes back on the next page load.
  }
}

export default function SiteHeader() {
  const [open, setOpen] = useState(false)
  const [signedIn, setSignedIn] = useState(false)
  const pathname = usePathname()
  const isActive = (to) => pathname === to || pathname.startsWith(`${to}/`)

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return
    // This state only picks the button. Protected pages still verify the session on the server.
    const { data: { subscription } } = getBrowserClient().auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session))
    })
    return () => subscription.unsubscribe()
  }, [])

  return (
    <>
      <div className="announcement">
        <Link className="announcement-link" href="/meal-plans#combo">
          Lunch bhi, dinner bhi. Dinner at lunch price with our combo plans
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
        <button className="announcement-close" type="button" aria-label="Dismiss announcement" onClick={dismissAnnouncement}>
          <X size={15} aria-hidden="true" />
        </button>
      </div>
      <header className="site-header">
        <Link className="logo-link" href="/" onClick={() => setOpen(false)}>
          <BrandMark />
        </Link>

        <nav className={open ? 'main-nav is-open' : 'main-nav'} aria-label="Primary navigation">
          {links.map((link) => (
            <Link
              key={link.to}
              href={link.to}
              onClick={() => setOpen(false)}
              className={isActive(link.to) ? 'nav-link is-active' : 'nav-link'}
              aria-current={isActive(link.to) ? 'page' : undefined}
            >
              {link.label}
            </Link>
          ))}
          <Link className="button button-small nav-order" href="/order" onClick={() => setOpen(false)}>
            <ShoppingBag size={18} />
            Order online
          </Link>
        </nav>

        <div className="header-actions">
          {signedIn ? (
            <form action="/auth/signout" method="post">
              <button className="header-auth" type="submit">
                <LogOut size={16} aria-hidden="true" />
                Sign out
              </button>
            </form>
          ) : (
            <Link className="header-auth" href="/login" onClick={() => setOpen(false)}>
              <LogIn size={16} aria-hidden="true" />
              Sign in
            </Link>
          )}
          <a className="header-phone" href={PHONE_HREF} aria-label={`Call Garam Dibba on ${CONTACT_PHONE_DISPLAY}`}>
            <Phone size={17} aria-hidden="true" />
            <span className="header-phone-full">{CONTACT_PHONE_DISPLAY}</span>
            <span className="header-phone-short">{CONTACT_PHONE_SHORT}</span>
          </a>
          <button
            className="menu-toggle"
            type="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((current) => !current)}
          >
            {open ? <X /> : <MenuIcon />}
          </button>
        </div>
      </header>
    </>
  )
}
