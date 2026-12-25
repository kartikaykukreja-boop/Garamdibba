'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CalendarDays, Home, MessageCircle, Moon, Utensils } from 'lucide-react'
import { whatsappHref } from './siteData.js'

const items = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/menu', label: 'Menu', icon: Utensils },
  { href: '/dinner', label: 'Dinner', icon: Moon },
  { href: '/meal-plans', label: 'Plans', icon: CalendarDays },
]

export default function MobileDock() {
  const pathname = usePathname()
  const isActive = (href) => pathname === href || (href !== '/' && pathname.startsWith(`${href}/`))

  return (
    <nav className="mobile-dock" aria-label="Quick navigation">
      {items.map(({ href, label, icon: Icon }) => (
        <Link
          className={isActive(href) ? 'mobile-dock-link is-active' : 'mobile-dock-link'}
          href={href}
          aria-current={isActive(href) ? 'page' : undefined}
          key={href}
        >
          <Icon aria-hidden="true" />
          <span>{label}</span>
        </Link>
      ))}
      <a
        className="mobile-dock-link mobile-dock-order"
        href={whatsappHref()}
        target="_blank"
        rel="noreferrer"
        aria-label="Get the Garam Dibba menu on WhatsApp"
      >
        <MessageCircle aria-hidden="true" />
        <span>Order</span>
      </a>
    </nav>
  )
}
