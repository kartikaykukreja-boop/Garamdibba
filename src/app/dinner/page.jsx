import { ChefHat, MessageCircle, Truck } from 'lucide-react'
import MenuWeeks from '../../MenuWeeks.jsx'
import {
  ButtonLink,
  CallToAction,
  ComboSection,
  DeliveryBand,
  DeliveryFacts,
  DinnerPlansSection,
  Eyebrow,
  FaqSection,
  Helper,
  OrderButton,
  PageHero,
  PhotoFigure,
} from '../../site.jsx'
import { photos } from '../../images.js'
import { currentMenuWeek } from '../../menuWeek.js'
import { buildMetadata } from '../../metadata.js'
import { DINNER_WEEK_NOTES, dinnerFaqs, dinnerMenu } from '../../siteData.js'

export const metadata = buildMetadata('/dinner')

// Rebuilt hourly so the current menu week changes on its own.
export const revalidate = 3600

const steps = [
  { icon: MessageCircle, title: 'Order by 7 PM', text: 'Send “MENU” on WhatsApp and pick a single dinner or a plan.' },
  { icon: ChefHat, title: 'We cook', text: 'Your dinner is cooked fresh in the evening, not kept from lunch.' },
  { icon: Truck, title: 'Delivered by 8 PM', text: 'A full, hot box at your door, Monday to Saturday.' },
]

export default function DinnerPage() {
  return (
    <main>
      <PageHero
        eyebrow="Dinner tiffin • Dehradun"
        title="Dinner tiffin in Dehradun, sorted."
        image={photos.everydayDabba.src}
        alt={photos.everydayDabba.alt}
        actions={(
          <>
            <OrderButton />
            <ButtonLink to="/dinner#dinner-plans" className="button-cream">See dinner plans</ButtonLink>
          </>
        )}
      >
        <p>
          Long day? Dinner’s on us. A different homestyle menu every night: dal, sabzi, rice, 3 rotis,
          curd and salad, delivered hot by 8 PM, Monday to Saturday.
        </p>
      </PageHero>

      <section className="how-section">
        <div className="shell">
          <div className="section-heading centered-heading">
            <Eyebrow>How dinner works</Eyebrow>
            <h2>Garam Dibba, ab raat ko bhi.</h2>
            <Helper>Now for dinner too.</Helper>
          </div>
          <div className="steps-grid steps-three">
            {steps.map(({ icon: Icon, title, text }, index) => (
              <article key={title}>
                <span>{index + 1}</span>
                <Icon aria-hidden="true" />
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <DinnerPlansSection />
      <ComboSection />

      <section className="section shell anchor-section" id="dinner-menu">
        <div className="section-heading">
          <Eyebrow>North Indian dinner</Eyebrow>
          <h2>The 2-week dinner menu</h2>
          <p className="section-sub section-sub-flush">
            Every night comes with rice, 3 rotis, curd and salad.
          </p>
        </div>
        <MenuWeeks
          id="dinner-menu-weeks"
          menu={dinnerMenu}
          notes={DINNER_WEEK_NOTES}
          thisWeek={currentMenuWeek()}
          seasonalNote="Seasonal vegetables may change based on freshness."
        />
        <div className="kitchen-photos">
          <PhotoFigure photo={photos.dinnerPavBhaji} sizes="(max-width: 760px) 92vw, 580px" />
          <PhotoFigure photo={photos.dinnerPaneerBhurji} sizes="(max-width: 760px) 92vw, 580px" />
        </div>
        <p className="photo-note">
          More from our kitchen. These dishes aren’t part of the two-week dinner menu above, so ask us on
          WhatsApp when they’re on.
        </p>
      </section>

      <DeliveryBand eyebrow="Delivery area and fees" title="Where we deliver dinner">
        <DeliveryFacts areas />
      </DeliveryBand>

      <FaqSection title="Dinner questions" faqs={dinnerFaqs} />

      <CallToAction title="Dinner tonight? Order by 7 PM." />
    </main>
  )
}
