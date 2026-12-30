import { CalendarDays, ClipboardList, MapPin, MessageCircle, Truck, Utensils } from 'lucide-react'
import {
  CallToAction,
  ButtonLink,
  DeliveryBand,
  DeliveryFacts,
  Eyebrow,
  FaqSection,
  OrderButton,
  OrderOnlineButton,
  PageHero,
  PlansSection,
} from '../../site.jsx'
import { deliveryFaqs } from '../../siteData.js'
import { photos } from '../../images.js'
import { buildMetadata } from '../../metadata.js'

export const metadata = buildMetadata('/tiffin-delivery-dehradun')

const steps = [
  { icon: Utensils, title: 'Explore the Menu', text: 'Choose from the current Garam Dibba vegetarian meals.' },
  { icon: ClipboardList, title: 'Select Your Plan', text: 'Choose lunch, dinner, a combo of both, or protein bowls.' },
  { icon: MessageCircle, title: 'Place Your Order', text: 'Send your order on WhatsApp or give us a call.' },
  { icon: Truck, title: 'Receive Your Meal', text: 'Dinner reaches you by 8 PM. We confirm lunch timing on WhatsApp.' },
]

export default function DeliveryPage() {
  return (
    <main>
      <PageHero
        eyebrow="Tiffin delivery • Dehradun"
        title="Tiffin Delivery in Dehradun"
        image={photos.tiffinDelivery.src}
        alt={photos.tiffinDelivery.alt}
        actions={(
          <>
            <OrderOnlineButton />
            <OrderButton />
            <ButtonLink to="/meal-plans#dinner-plans" className="button-cream">See dinner plans</ButtonLink>
          </>
        )}
      >
        <p>Make everyday meals easier with Garam Dibba’s vegetarian tiffin delivery service in Dehradun.</p>
        <p>Choose your meal, select a plan and place your order on WhatsApp.</p>
      </PageHero>

      <section className="how-section">
        <div className="shell">
          <div className="section-heading centered-heading">
            <Eyebrow>Step by step</Eyebrow>
            <h2>How Garam Dibba Delivery Works</h2>
          </div>
          <div className="steps-grid">
            {steps.map(({ icon: Icon, title, text }, index) => (
              <article key={title}>
                <span>{index + 1}</span>
                <Icon />
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section shell info-grid">
        <article className="info-card">
          <CalendarDays aria-hidden="true" />
          <h2>Delivery Schedule</h2>
          <p className="info-big">Monday–Saturday</p>
          <p>Lunch: order by 12:30 PM. Dinner: order by 7 PM, delivered by 8 PM. Sunday off.</p>
        </article>
        <article className="info-card">
          <MapPin aria-hidden="true" />
          <h2>Where Does Garam Dibba Deliver?</h2>
          <DeliveryFacts areas />
        </article>
      </section>

      <DeliveryBand eyebrow="Delivery near you" title="Looking for Tiffin Delivery Near You?">
        <p>
          Garam Dibba is an option for customers searching for vegetarian tiffin delivery, home tiffin
          delivery and convenient everyday meals in Dehradun.
        </p>
      </DeliveryBand>

      <PlansSection />

      <FaqSection title="Delivery questions" faqs={deliveryFaqs} />

      <CallToAction />
    </main>
  )
}
