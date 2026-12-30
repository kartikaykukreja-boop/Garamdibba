import { ArrowRight, CalendarDays, Package, Repeat } from 'lucide-react'
import {
  ButtonLink,
  CallToAction,
  ComboSection,
  DinnerPlansSection,
  Eyebrow,
  FaqSection,
  HowSteps,
  NutritionLink,
  OffersSection,
  OrderButton,
  OrderOnlineButton,
  PageHero,
  PlanGrid,
  ProteinBowlProgram,
  ProteinBowlsHeading,
} from '../../site.jsx'
import { photos } from '../../images.js'
import { buildMetadata } from '../../metadata.js'
import { mealPlanFaqs, priceOf } from '../../siteData.js'

export const metadata = buildMetadata('/meal-plans')

export default function MealPlansPage() {
  return (
    <main>
      <PageHero
        eyebrow="Meal plans & prices"
        title="Tiffin Plans & Prices in Dehradun"
        image={photos.everydayDabba.src}
        alt={photos.everydayDabba.alt}
        actions={(
          <>
            <OrderOnlineButton />
            <OrderButton />
            <ButtonLink to="/menu" className="button-cream">View Menu</ButtonLink>
          </>
        )}
      >
        <p>
          Lunch, dinner, a combo of both, or protein bowls. Pick a plan for each, delivered Monday to
          Saturday.
        </p>
        <p><NutritionLink className="hero-pdf-link" /></p>
      </PageHero>

      <ComboSection />

      <section className="section shell plans-light anchor-section" id="plans">
        <div className="section-heading centered-heading">
          <Eyebrow>North Indian lunch</Eyebrow>
          <h2>Lunch plans</h2>
          <p className="section-sub">Dal, sabzi, rice, 3 rotis, curd and salad, on a two-week rotating menu.</p>
        </div>
        <PlanGrid />
        <div className="plans-foot">
          <p>
            <CalendarDays size={18} aria-hidden="true" />
            <span><strong>Order by 12:30 PM, Monday to Saturday.</strong> The longer your plan, the lower the per-box price.</span>
          </p>
        </div>
      </section>

      <DinnerPlansSection />

      <section className="section shell protein-plans-page anchor-section theme-bowls" id="protein-bowl-plans">
        <div className="active-week-heading">
          <ProteinBowlsHeading title="Bowl Plans" />
          <span className="veg-badge"><span>●</span> 7 bowls to choose from</span>
        </div>
        <ProteinBowlProgram />
      </section>

      <OffersSection />

      <section className="values-section">
        <div className="shell story-grid">
          <div className="story-title">
            <Eyebrow>Recurring tiffin</Eyebrow>
            <h2>Daily, Weekly or Monthly Tiffin?</h2>
          </div>
          <div className="story-copy">
            <p className="story-lede">A plan for each routine.</p>
            <p>
              Start with a 1-Day Plan, choose a 1-Week Plan, or go for a 2-Week or 4-Week Plan when you
              want a longer-term tiffin routine.
            </p>
            <ul className="check-list">
              <li><Repeat aria-hidden="true" /> Daily tiffin: 1-Day Plan, ₹{priceOf.daily.lunch} lunch / ₹{priceOf.daily.dinner} dinner</li>
              <li><CalendarDays aria-hidden="true" /> Weekly tiffin: 1-Week Plan, ₹{priceOf.weekly.lunch} lunch / ₹{priceOf.weekly.dinner} dinner</li>
              <li><Package aria-hidden="true" /> Monthly tiffin: 4-Week Plan, ₹{priceOf.monthly.lunch} lunch / ₹{priceOf.monthly.dinner} dinner</li>
            </ul>
            <a className="text-link" href="#plans">View All Plans <ArrowRight size={18} aria-hidden="true" /></a>
          </div>
        </div>
      </section>

      <HowSteps title="Start your plan in three taps." />

      <FaqSection title="Plan questions" faqs={mealPlanFaqs} />

      <CallToAction title="Pick a plan. We’ll handle the cooking." />
    </main>
  )
}
