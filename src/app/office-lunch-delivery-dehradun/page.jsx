import { Building2, Clock3, Truck, Utensils } from 'lucide-react'
import {
  ButtonLink,
  CallToAction,
  DeliveryBand,
  DeliveryFacts,
  DinnerNote,
  Eyebrow,
  FaqSection,
  OffersSection,
  OrderButton,
  PageHero,
  PlansSection,
} from '../../site.jsx'
import { photos } from '../../images.js'
import { buildMetadata } from '../../metadata.js'
import { officeFaqs } from '../../siteData.js'

export const metadata = buildMetadata('/office-lunch-delivery-dehradun')

const reasons = [
  { icon: Clock3, title: 'Order by 12:30 PM', text: 'Orders after that go to the next delivery day. We deliver Monday to Saturday.' },
  { icon: Utensils, title: 'A full lunch', text: 'Dal, sabzi, rice, 3 rotis, curd and salad, on a menu that rotates over two weeks.' },
  { icon: Truck, title: 'Up to 7 km for teams', text: 'Orders of 10 or more tiffins can be delivered up to 7 km from our kitchen.' },
]

export default function OfficeLunchPage() {
  return (
    <main>
      <PageHero
        eyebrow="Office lunch • Dehradun"
        title="Office Lunch Delivery in Dehradun"
        image={photos.tiffinDelivery.src}
        alt={photos.tiffinDelivery.alt}
        actions={(
          <>
            <OrderButton />
            <ButtonLink to="/menu#north-indian" className="button-cream">See the lunch menu</ButtonLink>
          </>
        )}
      >
        <p>
          Homestyle vegetarian lunch for your desk or your whole team, cooked at IT Park and delivered
          around Sahastradhara Road.
        </p>
      </PageHero>

      <section className="section shell">
        <div className="section-heading">
          <Eyebrow>For one desk or fifty</Eyebrow>
          <h2>Lunch your team will actually look forward to.</h2>
          <DinnerNote />
        </div>
        <div className="reason-grid">
          {reasons.map(({ icon: Icon, title, text }) => (
            <article className="reason-card" key={title}>
              <Icon aria-hidden="true" />
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <p className="section-note"><Building2 size={18} aria-hidden="true" /> 10 or more on the same plan? Your team gets 10% off.</p>
      </section>

      <PlansSection title="Lunch plans for the work week" />
      <OffersSection />

      <DeliveryBand eyebrow="Office delivery" title="Do we reach your office?">
        <DeliveryFacts areas />
      </DeliveryBand>

      <FaqSection title="Office lunch questions" faqs={officeFaqs} />
      <CallToAction title="Lunch for the team, sorted." />
    </main>
  )
}
