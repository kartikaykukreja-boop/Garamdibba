import { MapPin, Moon, Soup } from 'lucide-react'
import {
  ButtonLink,
  CallToAction,
  ComboTeaser,
  DeliveryBand,
  DeliveryFacts,
  DinnerNote,
  Eyebrow,
  FaqSection,
  KitchenAddress,
  OrderButton,
  PageHero,
  PlansSection,
} from '../../site.jsx'
import { photos } from '../../images.js'
import { buildMetadata } from '../../metadata.js'
import { FROM, KITCHEN_HOURS, itParkFaqs } from '../../siteData.js'

export const metadata = buildMetadata('/tiffin-near-it-park-dehradun')

export default function ItParkPage() {
  return (
    <main>
      <PageHero
        eyebrow="IT Park • Sahastradhara Road"
        title="Tiffin Near IT Park, Dehradun"
        image={photos.everydayDabba.src}
        alt={photos.everydayDabba.alt}
        actions={(
          <>
            <OrderButton />
            <ButtonLink to="/meal-plans" className="button-cream">View Meal Plans</ButtonLink>
          </>
        )}
      >
        <p>
          Our kitchen is at IT Park on Sahastradhara Road, so your vegetarian lunch and dinner don’t have
          far to travel. Delivery is free up to 3 km.
        </p>
      </PageHero>

      <section className="section shell">
        <div className="section-heading">
          <Eyebrow>Your neighbourhood kitchen</Eyebrow>
          <h2>Cooked here, delivered around here.</h2>
          <DinnerNote />
        </div>
        <div className="reason-grid">
          <article className="reason-card">
            <Soup aria-hidden="true" />
            <h3>Lunch from ₹{FROM.lunch} a box</h3>
            <p>Dal, sabzi, rice, 3 rotis, curd and salad. Order by 12:30 PM.</p>
          </article>
          <article className="reason-card">
            <Moon aria-hidden="true" />
            <h3>Dinner from ₹{FROM.dinner} a box</h3>
            <p>A different menu from lunch. Order by 7 PM, delivered by 8 PM.</p>
          </article>
          <article className="reason-card">
            <MapPin aria-hidden="true" />
            <h3>Find the kitchen</h3>
            <p><KitchenAddress /></p>
            <p>{KITCHEN_HOURS}</p>
          </article>
        </div>
      </section>

      <DeliveryBand title="Areas we cover near IT Park">
        <DeliveryFacts areas />
      </DeliveryBand>

      <PlansSection />
      <ComboTeaser />
      <FaqSection faqs={itParkFaqs} />
      <CallToAction />
    </main>
  )
}
