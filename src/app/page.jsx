import Link from 'next/link'
import {
  ArrowRight,
  Camera,
  CalendarCheck,
  CalendarDays,
  ChefHat,
  MapPin,
  MessageCircle,
  Moon,
  RefreshCw,
  Soup,
  Sparkles,
  Utensils,
} from 'lucide-react'
import CutoffCountdown from '../components/CutoffCountdown.jsx'
import HomeHero from '../HomeHero.jsx'
import {
  BowlShowcase,
  ButtonLink,
  CallToAction,
  ComboTeaser,
  DeliveryBand,
  DeliveryFacts,
  Eyebrow,
  FaqSection,
  FounderSection,
  Helper,
  InstagramStrip,
  OffersSection,
  OrderButton,
  OrderOnlineButton,
  PhotoFigure,
  PlansSection,
  ReviewsSection,
  WeekMenu,
} from '../site.jsx'
import { photos } from '../images.js'
import { currentMenuWeek } from '../menuWeek.js'
import { buildMetadata } from '../metadata.js'
import { FROM, homeFaqs, whatsappHref } from '../siteData.js'

export const metadata = buildMetadata('/')

// Rebuilt hourly so "This week's menu" changes on its own.
export const revalidate = 3600

const promises = [
  { icon: ChefHat, title: 'Cooked fresh every day', text: 'Lunch in the morning, dinner in the evening. Nothing reheated from yesterday.' },
  { icon: Utensils, title: '3 rotis, no shortcuts', text: 'Dal, sabzi, rice, 3 rotis, curd and salad in every box.' },
  { icon: RefreshCw, title: 'Two weeks, no repeat', text: 'A rotating two-week menu, so Monday doesn’t taste like last Monday.' },
  { icon: Camera, title: 'Real food, real photos', text: 'What you see here is what comes in your dibba.' },
  { icon: CalendarCheck, title: 'Mon–Sat, on time', text: 'Order lunch by 12:30 PM, dinner by 7 PM.' },
]

export default function HomePage() {
  const week = currentMenuWeek()

  return (
    <main>
      <HomeHero />
      <div className="shell menu-countdown"><CutoffCountdown /></div>

      <section className="mobile-home-actions shell" aria-labelledby="mobile-actions-title">
        <div className="mobile-section-heading">
          <p className="eyebrow">Start here</p>
          <h2 id="mobile-actions-title">What would you like?</h2>
        </div>
        <div className="mobile-action-grid">
          <Link href="/menu#protein-bowls">
            <Sparkles aria-hidden="true" />
            <span><strong>Protein bowls</strong><small>7 flavours</small></span>
            <ArrowRight aria-hidden="true" />
          </Link>
          <Link href="/menu#north-indian">
            <Soup aria-hidden="true" />
            <span><strong>North Indian</strong><small>Homestyle lunch</small></span>
            <ArrowRight aria-hidden="true" />
          </Link>
          <Link href="/dinner">
            <Moon aria-hidden="true" />
            <span><strong>Dinner</strong><small>Order by 7 PM</small></span>
            <ArrowRight aria-hidden="true" />
          </Link>
          <Link href="/meal-plans">
            <CalendarDays aria-hidden="true" />
            <span><strong>Meal plans</strong><small>From 1 day</small></span>
            <ArrowRight aria-hidden="true" />
          </Link>
          <a href={whatsappHref()} target="_blank" rel="noreferrer">
            <MapPin aria-hidden="true" />
            <span><strong>Check delivery</strong><small>Ask on WhatsApp</small></span>
            <ArrowRight aria-hidden="true" />
          </a>
        </div>
      </section>

      <div className="marquee" aria-label="Garam Dibba qualities">
        <div>
          <span>Vegetarian menu</span><b>✦</b><span>Lunch + dinner</span><b>✦</b>
          <span>Delivered Mon–Sat</span><b>✦</b><span>Ghar jaisa <Helper>Just like home</Helper></span><b>✦</b>
          <span>Dibba kholke dekho <Helper>Open the box and see.</Helper></span><b>✦</b>
        </div>
      </div>

      <section className="section shell home-intro">
        <div>
          <Eyebrow>Made for Dehradun</Eyebrow>
          <h2>Tiffin Service in Dehradun</h2>
          <p className="story-lede intro-lede">
            Finding a reliable tiffin service in Dehradun shouldn’t mean settling for the same meal every day.
          </p>
          <PhotoFigure className="intro-photo" photo={photos.everydayDabba} sizes="(max-width: 760px) 92vw, 600px" />
        </div>
        <div className="intro-copy">
          <p>
            Garam Dibba is built for people in Dehradun who want everyday food to be convenient,
            vegetarian and more interesting. Whether you’re a student, working professional,
            fitness-conscious customer or simply looking for an easier way to manage your meals,
            Garam Dibba gives you a simple way to plan your food.
          </p>
          <p>
            Our menu has seven vegetarian protein bowls, from Hot & Sour Paneer and Paneer Pasanda to
            Paneer Lababdar, Pindi Chole, Tandoori Malai Paneer, Tex-Mex and Pesto Paneer, plus a
            two-week North Indian menu for lunch and dinner.
          </p>
          <p>Choose a single box or a longer meal plan depending on your routine.</p>
          <div className="inline-actions">
            <ButtonLink to="/tiffin-service-dehradun" className="button-outline">Explore Tiffin Service in Dehradun</ButtonLink>
            <Link className="text-link" href="/dinner">See dinner <ArrowRight size={18} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      <section className="section menu-teaser week-section">
        <div className="shell">
          <div className="section-heading heading-row">
            <div>
              <Eyebrow>North Indian lunch · {week}</Eyebrow>
              <h2>This week’s menu</h2>
            </div>
            <ButtonLink to="/menu#north-indian" className="button-outline">Full 2-week menu</ButtonLink>
          </div>
          <WeekMenu week={week} />
        </div>
      </section>

      <section className="section bowls-section theme-bowls">
        <div className="shell">
          <div className="section-heading heading-row">
            <div>
              <Eyebrow>The protein bowls</Eyebrow>
              <h2>Seven bowls. Zero repetitive lunches.</h2>
            </div>
            <ButtonLink to="/menu" className="button-outline">See the full menu</ButtonLink>
          </div>
          <BowlShowcase />
        </div>
      </section>

      <section className="plan-preview" aria-labelledby="glance-title">
        <div className="shell">
          <div className="mobile-section-heading">
            <p className="eyebrow eyebrow-light">Pick your routine</p>
            <h2 id="glance-title">Plans at a glance</h2>
            <p>Choose the food first. Pick the duration when you are ready.</p>
          </div>
          <div className="glance-options">
            <Link href="/meal-plans#plans">
              <Utensils aria-hidden="true" />
              <span><strong>Lunch plans</strong><small>from ₹{FROM.lunch} a box</small></span>
              <ArrowRight aria-hidden="true" />
            </Link>
            <Link href="/meal-plans#dinner-plans">
              <Moon aria-hidden="true" />
              <span><strong>Dinner plans</strong><small>from ₹{FROM.dinner} a box</small></span>
              <ArrowRight aria-hidden="true" />
            </Link>
            <Link href="/meal-plans#protein-bowl-plans">
              <Sparkles aria-hidden="true" />
              <span><strong>Protein bowl plans</strong><small>from ₹{FROM.bowl} a bowl</small></span>
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <ComboTeaser />

      <div className="desktop-home-plans">
        <PlansSection />
      </div>

      <section className="section shell promise-section">
        <div className="section-heading centered-heading">
          <Eyebrow>Every box, every day</Eyebrow>
          <h2>Our promise</h2>
        </div>
        <div className="promise-cards">
          {promises.map(({ icon: Icon, title, text }) => (
            <article key={title}>
              <Icon aria-hidden="true" />
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <ReviewsSection />

      <FounderSection />

      <DeliveryBand title="Looking for a Tiffin Service Near You?">
        <DeliveryFacts areas />
      </DeliveryBand>

      <OffersSection />

      <FaqSection faqs={homeFaqs} />

      <InstagramStrip />

      <div className="desktop-only"><CallToAction /></div>

      <section className="mobile-order-prompt">
        <div className="shell">
          <div>
            <p className="eyebrow eyebrow-light"><MessageCircle size={15} aria-hidden="true" /> Lunch or dinner?</p>
            <h2>Order in a minute.</h2>
            <p>Order lunch and bowls online, or send “MENU” on WhatsApp for dinner and combos.</p>
          </div>
          <div className="cta-buttons">
            <OrderOnlineButton className="button-cream" />
            <OrderButton />
          </div>
        </div>
      </section>
    </main>
  )
}
