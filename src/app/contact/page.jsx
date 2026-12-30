import Image from 'next/image'
import { Clock3, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { CallToAction, DeliveryFacts, Eyebrow, KitchenAddress, OrderButton, PageHero } from '../../site.jsx'
import {
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  KITCHEN_HOURS,
  PHONE_HREF,
} from '../../siteData.js'
import { bowlImages, photos } from '../../images.js'
import { buildMetadata } from '../../metadata.js'

export const metadata = buildMetadata('/contact')

export default function ContactPage() {
  return (
    <main>
      <PageHero
        eyebrow="Get in touch"
        title="Let’s sort your lunch and dinner."
        image={bowlImages['pindi-chole']}
        alt="Pindi Chole bowl with spiced chickpeas, rice, pickled onion and ginger, a vegetarian protein meal."
      >
        <p>
          Message us on WhatsApp, give us a call or drop an email—whatever’s easiest. We deliver
          vegetarian tiffin in Dehradun, Monday to Saturday.
        </p>
      </PageHero>

      <section className="section shell promise-grid">
        <div className="promise-art qr-art">
          <Image
            src={photos.whatsappQr.src}
            alt={photos.whatsappQr.alt}
            sizes="(max-width: 760px) 90vw, 440px"
          />
          <div className="promise-note">Scan for the menu</div>
        </div>
        <div className="promise-copy">
          <Eyebrow>Reach us directly</Eyebrow>
          <h2>Three easy ways to say hi.</h2>
          <ul className="check-list">
            <li>
              <MessageCircle />
              <span>
                <strong>WhatsApp</strong> — scan the QR code or tap the button below, send “MENU” and we’ll reply with the full menu.
              </span>
            </li>
            <li>
              <Phone />
              <span>
                <strong>Call or WhatsApp</strong> —{' '}
                <a className="text-link" href={PHONE_HREF}>{CONTACT_PHONE_DISPLAY}</a>
              </span>
            </li>
            <li>
              <Mail />
              <span>
                <strong>Email</strong> —{' '}
                <a className="text-link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              </span>
            </li>
            <li>
              <MapPin />
              <span>
                <strong>Kitchen</strong> — <KitchenAddress />
              </span>
            </li>
          </ul>
          <div className="hero-actions">
            <OrderButton />
          </div>
        </div>
      </section>

      <section className="section-flush shell info-grid">
        <article className="info-card">
          <Clock3 aria-hidden="true" />
          <h2>Order times</h2>
          <p>Lunch: order by 12:30 PM. Dinner: order by 7 PM. Monday to Saturday; Sunday off.</p>
          <p>{KITCHEN_HOURS}</p>
        </article>
        <article className="info-card">
          <MapPin aria-hidden="true" />
          <h2>Delivery</h2>
          <DeliveryFacts areas />
        </article>
      </section>

      <CallToAction title="Aaj ka lunch, sort kar lete hain?" helper="Shall we sort today’s lunch?" />
    </main>
  )
}
