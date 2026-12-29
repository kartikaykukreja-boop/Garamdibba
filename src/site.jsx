import Image from 'next/image'
import Link from 'next/link'
import { bowlProteinRange } from './nutritionData.js'
import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Clock3,
  Download,
  MapPin,
  MessageCircle,
  Phone,
  Star,
  Utensils,
} from 'lucide-react'
import {
  ADDRESS,
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  DELIVERY_AREA_TEXT,
  DELIVERY_FACTS,
  GOOGLE_PROFILE_URL,
  GOOGLE_RATING,
  GOOGLE_REVIEW_URL,
  KITCHEN_HOURS,
  MENU_PDF,
  PHONE_HREF,
  SOCIAL_LINKS,
  bowls,
  comboPlans,
  dinnerPlans,
  faqSchema,
  googleReviews,
  northIndianMenu,
  plans,
  proteinBowlPlans,
  proteinBowlRotation,
  rupees,
  weeklyCombo,
  whatsappHref,
} from './siteData.js'
import { bowlImages, instagramPhotos, photos } from './images.js'
import { JsonLd } from './seo.jsx'
import { BUSINESS } from './lib/rules.js'
import SocialLinks from './SocialLinks.jsx'
import { BrandMark, ButtonLink, Eyebrow, Helper, OrderButton, OrderOnlineButton } from './ui.jsx'

export { ButtonLink, Eyebrow, Helper, OrderButton, OrderOnlineButton }

// Protein Bowls sub-brand icon: a bowl with paneer and three steam lines (line art, one colour).
export function BowlIcon(props) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M18 3.5c-1.8 2.2 1.8 4.1 0 6.6M24.2 3c-1.8 2.2 1.8 4.1 0 6.6M30.4 3.5c-1.8 2.2 1.8 4.1 0 6.6" />
      <path d="M15.6 22.6l1.1-5.4 5.3 1.2-1 5.1M24.4 22.8l2.2-4.6 4.8 2.1-1.2 2.7" />
      <path d="M5.8 23.4c12.3-.6 24.2-.5 36.4.2-.4 8.9-7.7 14.6-18.1 14.6S6.3 32.4 5.8 23.4z" />
      <path d="M17.6 42.4c4.3-.5 8.5-.5 12.9.1" />
    </svg>
  )
}

// "Protein Bowls" sub-brand heading: icon, then Protein (handwritten) over Bowls.
export function ProteinBowlsHeading({ as: Tag = 'h2', title = 'Bowls' }) {
  return (
    <Tag className="subbrand-heading">
      <BowlIcon />
      <span>
        <small>Protein</small>
        <strong>{title}</strong>
      </span>
    </Tag>
  )
}

const founderStory = [
  'Garam Dibba started with something very close to my heart, my children. When both of them left for college, I often found myself wondering what they would eat and whether they would get the kind of food they were used to having at home. That thought stayed with me, and it made me realise how much we all miss a simple, familiar meal when we are away from home.',
  'I had also always wanted to do something of my own in life. When the opportunity came, I felt that perhaps this was the path meant for me, and I decided to take that step. That journey eventually led me to start and run Tea Time, where I got the chance to cook for and serve so many different people.',
  'Over time, I understood that a lot of people who come to us feel the same way. Many are living away from their families, and when they eat out, they don’t always want something fancy. Sometimes, they simply want food that feels homely, comforting and familiar, the kind of food they grew up eating.',
  'For me, good food has always been simple. Dal, rice, sabzi and the feeling of a proper home-cooked meal. And while making food for people, there is one thing I never want to compromise on, quality.',
  'Garam Dibba comes from that same feeling. I want every dibba to carry the warmth and comfort of a meal made at home, simple food, made with care and served with love. ❤️',
]

export function PageHero({ eyebrow, title, helper, children, image, alt, art, actions }) {
  return (
    <section className="page-hero">
      <div className="shell page-hero-grid">
        <div className="page-hero-copy">
          <Eyebrow light>{eyebrow}</Eyebrow>
          <h1>{title}</h1>
          {helper && <Helper>{helper}</Helper>}
          {children}
          {actions && <div className="hero-actions page-hero-actions">{actions}</div>}
        </div>
        {art ?? (
          <div className="about-hero-art">
            <Image
              src={image}
              alt={alt}
              preload
              placeholder="blur"
              quality={85}
              sizes="(max-width: 980px) 100vw, 650px"
            />
          </div>
        )}
      </div>
    </section>
  )
}

// Showcase tile sizes follow the 4-column grid: tile 1 is 2×2, tile 6 is 2 wide.
const tileSizes = (index) => {
  if (index === 0) return '(max-width: 760px) 100vw, 590px'
  if (index >= 5) return '(max-width: 760px) 100vw, 590px'
  return '(max-width: 760px) 50vw, 290px'
}

export function BowlShowcase() {
  return (
    <div className="bowl-showcase">
      {bowls.map((bowl, index) => (
        <Link className="bowl-tile" href="/menu#protein-bowls" key={bowl.slug}>
          <Image
            src={bowlImages[bowl.slug]}
            alt={bowl.alt}
            placeholder="blur"
            sizes={tileSizes(index)}
          />
          <span className="bowl-tile-caption">
            <small>{bowl.style}</small>
            <strong>{bowl.name}</strong>
          </span>
        </Link>
      ))}
    </div>
  )
}

export function BowlCards() {
  return (
    <div className="bowl-card-grid">
      {bowls.map((bowl) => (
        <article className="bowl-card" key={bowl.slug}>
          <figure>
            <Image
              src={bowlImages[bowl.slug]}
              alt={bowl.alt}
              placeholder="blur"
              sizes="(max-width: 760px) 40vw, (max-width: 980px) 50vw, 290px"
            />
            <span className="bowl-style">{bowl.style}</span>
            {bowl.onRequest && <span className="bowl-on-request">On request</span>}
            {bowl.nutrition && (
              <span className="protein-badge">
                <strong>~{bowl.nutrition.protein}g</strong>
                <small>Protein</small>
                <small>approx.</small>
              </span>
            )}
          </figure>
          <div className="bowl-card-body">
            <span className="menu-index">{bowl.number}</span>
            <h3>{bowl.name}</h3>
            <p>{bowl.blurb}</p>
            <OrderOnlineButton className="menu-order-link" bowl={bowl.slug}>Order this bowl</OrderOnlineButton>
          </div>
        </article>
      ))}
    </div>
  )
}

export function HeroMosaic({ className = '' }) {
  return (
    <div className={`hero-mosaic ${className}`.trim()} aria-hidden="true">
      {bowls.slice(1, 5).map((bowl, index) => (
        <Image
          src={bowlImages[bowl.slug]}
          alt=""
          key={bowl.slug}
          placeholder="blur"
          preload={index === 0}
          sizes="(max-width: 980px) 50vw, 320px"
        />
      ))}
    </div>
  )
}

export function PlanGrid({ items = plans, unit = 'box' }) {
  const units = unit === 'box' ? 'boxes' : `${unit}s`

  return (
    <div className={items.length === 4 ? 'plan-grid plan-grid-four' : 'plan-grid'}>
      {items.map((plan) => (
        <article
          className={plan.best ? 'plan-card is-best' : 'plan-card'}
          key={plan.id}
          data-card-meal={plan.meal}
          data-card-plan={plan.term}
        >
          {plan.best && (
            <span className="plan-badge">{plan.meal === 'combo' ? 'Best value' : `Lowest per-${unit} price`}</span>
          )}
          <h3>{plan.name}</h3>
          <p className="plan-price">
            <span>₹{plan.price}</span>
            <small>/{unit}</small>
          </p>
          <p className="plan-total">
            <span>{plan.boxes} {plan.boxes === 1 ? unit : units}</span>
            <strong>{rupees(plan.total)} total</strong>
          </p>
          {plan.saving && <p className="plan-saving">You save {rupees(plan.saving)}</p>}
          <p className="plan-note">{plan.note}</p>
          {/* Dinner and combo plans are not in the online catalog yet, so they go to WhatsApp. */}
          {plan.meal === 'lunch' || plan.meal === 'bowl' ? (
            <OrderOnlineButton className="menu-order-link" plan={plan.id}>Choose plan</OrderOnlineButton>
          ) : (
            <OrderButton className="menu-order-link" plan={plan}>Choose plan</OrderButton>
          )}
        </article>
      ))}
    </div>
  )
}

export function ComboSection() {
  return (
    <section className="combo-section anchor-section" id="combo">
      <div className="shell">
        <div className="section-heading centered-heading">
          <Eyebrow>Lunch bhi, dinner bhi</Eyebrow>
          <h2>Lunch + Dinner combo: dinner at lunch price</h2>
          <p className="section-sub">One plan, one payment, both meals sorted.</p>
        </div>
        <PlanGrid items={comboPlans} />
        <p className="section-note">Savings are against buying the same lunch and dinner plans separately.</p>
      </div>
    </section>
  )
}

export function ComboTeaser() {
  return (
    <section className="combo-section combo-teaser">
      <div className="shell combo-teaser-inner">
        <div>
          <Eyebrow>One plan, one payment</Eyebrow>
          <h2>Lunch + Dinner combo: dinner at lunch price</h2>
          <p>
            {rupees(weeklyCombo.total)} a week for {weeklyCombo.boxes} boxes, ₹{weeklyCombo.price} each. You save{' '}
            {rupees(weeklyCombo.saving)} against separate plans.
          </p>
        </div>
        <ButtonLink to="/meal-plans#combo">See combo plans</ButtonLink>
      </div>
    </section>
  )
}

export function DinnerPlansSection() {
  return (
    <section className="section shell plans-light anchor-section" id="dinner-plans">
      <div className="section-heading centered-heading">
        <Eyebrow>North Indian dinner</Eyebrow>
        <h2>Dinner plans</h2>
        <p className="section-sub">A different menu from lunch, in the same full box.</p>
      </div>
      <PlanGrid items={dinnerPlans} />
      <div className="plans-foot">
        <p>
          <Clock3 size={18} aria-hidden="true" />
          <span>Order by 7 PM. Delivered by 8 PM, Monday to Saturday.</span>
        </p>
      </div>
    </section>
  )
}

export function OffersSection() {
  return (
    <section className="section shell offers-section anchor-section" id="offers">
      <div className="section-heading centered-heading">
        <Eyebrow>Offers</Eyebrow>
        <h2>Better when you share.</h2>
      </div>
      <div className="offers-grid">
        <article>
          <strong className="offer-value">5% off</strong>
          <h3>Refer a friend: you both get 5% off.</h3>
          <p>Your friend just tells us your name on WhatsApp.</p>
        </article>
        <article>
          <strong className="offer-value">10% off</strong>
          <h3>Ordering for your office or PG? Order 10 or more of the same plan together and get 10% off.</h3>
          <p>For example 10 Daily boxes or 10 four-week plans.</p>
        </article>
      </div>
      <p className="offers-terms">T&amp;C apply. One offer per order, maximum 10%.</p>
    </section>
  )
}

export function ReviewsSection() {
  return (
    <section className="values-section reviews-section">
      <div className="shell">
        <div className="section-heading heading-row">
          <div>
            <Eyebrow>Customer stories</Eyebrow>
            <h2>What people say.</h2>
            <p className="google-rating">{GOOGLE_RATING}</p>
          </div>
          <a className="text-link" href={GOOGLE_PROFILE_URL} target="_blank" rel="noreferrer">
            Read our Google reviews <ArrowRight size={18} aria-hidden="true" />
          </a>
        </div>
        <div className="reviews-grid">
          {googleReviews.map(({ name, text }) => (
            <figure className="review-card" key={name}>
              <span className="review-stars" role="img" aria-label="5 out of 5 stars">
                {[1, 2, 3, 4, 5].map((star) => <Star size={17} fill="currentColor" key={star} aria-hidden="true" />)}
              </span>
              <blockquote>“{text}”</blockquote>
              <figcaption><strong>{name}</strong><span>Google review</span></figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

export function InstagramStrip() {
  return (
    <section className="section shell instagram-section">
      <div className="section-heading heading-row">
        <div>
          <Eyebrow>From our kitchen</Eyebrow>
          <h2>On the Gram @garamdibba</h2>
        </div>
        <div className="inline-actions">
          <OrderButton />
          <a className="text-link" href={SOCIAL_LINKS.instagram} target="_blank" rel="noreferrer">
            Follow on Instagram <ArrowRight size={18} aria-hidden="true" />
          </a>
        </div>
      </div>
      <div className="instagram-grid">
        {instagramPhotos.map((item) => (
          <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noreferrer" key={item.caption}>
            <figure className="gallery-item">
              <Image src={item.src} alt={item.alt} placeholder="blur" sizes="(max-width: 760px) 45vw, 190px" />
              <figcaption>{item.caption}</figcaption>
            </figure>
          </a>
        ))}
      </div>
    </section>
  )
}

export function PhotoFigure({ photo, sizes, className }) {
  return (
    <figure className={className}>
      <Image src={photo.src} alt={photo.alt} placeholder="blur" sizes={sizes} />
      {photo.caption && <figcaption>{photo.caption}</figcaption>}
    </figure>
  )
}

export function MenuPdfLink({ className = 'text-link' }) {
  return (
    <a className={className} href={MENU_PDF} target="_blank" rel="noreferrer">
      <Download size={17} aria-hidden="true" /> Download the full menu (PDF)
    </a>
  )
}

export function NutritionLink({ className = 'text-link' }) {
  return (
    <Link className={className} href="/nutrition">
      See nutrition <ArrowRight size={17} aria-hidden="true" />
    </Link>
  )
}

export function DinnerNote() {
  return (
    <p className="dinner-note">
      Now delivering dinner too, Monday to Saturday. Order by 7 PM.{' '}
      <Link className="inline-link" href="/dinner">See dinner</Link>
    </p>
  )
}

export function ProteinBowlProgram({ showPlans = true }) {
  return (
    <div className="protein-program">
      <div className="protein-program-heading">
        <div>
          <Eyebrow>Your week, sorted</Eyebrow>
          <h3>6-Bowl Weekly Rotation</h3>
          <p>One bowl each day from Monday to Saturday. Sunday is off.</p>
        </div>
        <span className="rotation-badge">{bowlProteinRange().map((grams) => `~${grams}`).join('–')}g protein (approx.)</span>
      </div>

      <ol className="rotation-grid">
        {proteinBowlRotation.map(({ day, bowl }, index) => (
          <li key={day}>
            <span className="rotation-day">{day}</span>
            <span className="rotation-number">0{index + 1}</span>
            <strong>{bowl}</strong>
          </li>
        ))}
      </ol>

      <div className="custom-weekly-menu">
        <div>
          <span className="menu-number">Make it yours</span>
          <h3>Build Your Own Weekly Menu</h3>
          <p>Pick a bowl for each day, Monday to Saturday. Repeats are fine.</p>
        </div>
        <div className="custom-menu-actions">
          <ul className="custom-bowl-list" aria-label="Seven bowls available for a custom weekly menu">
            {bowls.map((bowl) => <li key={bowl.slug}>{bowl.name}</li>)}
          </ul>
          <OrderButton>Build my weekly menu</OrderButton>
        </div>
      </div>

      {showPlans && (
        <div className="protein-plan-block plans-light">
          <div className="section-heading centered-heading">
            <Eyebrow>Protein bowl plans</Eyebrow>
            <h3>Choose Your Protein Bowl Plan</h3>
            <p className="section-sub">These prices apply to protein bowls and are separate from the North Indian lunch and dinner plans.</p>
          </div>
          <PlanGrid items={proteinBowlPlans} unit="bowl" />
          <div className="plans-foot">
            <p>
              <CalendarDays size={18} aria-hidden="true" />
              <span><strong>Delivery: Monday–Saturday.</strong> The 1-week plan includes six bowls, with Sunday off.</span>
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export function PlansSection({
  eyebrow = 'North Indian lunch plans',
  title = 'Homestyle Lunch Plans That Fit Your Routine',
  intro = 'These plans apply to the North Indian lunch menu. Dinner and protein bowl plans are priced separately.',
  showLink = true,
}) {
  return (
    <section className="plans-section">
      <div className="shell">
        <div className="section-heading centered-heading">
          <Eyebrow light>{eyebrow}</Eyebrow>
          <h2>{title}</h2>
          {intro && <p className="section-sub">{intro}</p>}
        </div>
        <PlanGrid />
        <div className="plans-foot">
          <p>
            <CalendarDays size={18} aria-hidden="true" />
            <span><strong>Delivery: Monday–Saturday.</strong> Choose your plan, explore the menu and make everyday meals one less thing to think about.</span>
          </p>
          <div className="hero-actions">
            <ButtonLink to="/meal-plans#dinner-plans" className="button-cream">See dinner plans</ButtonLink>
            {showLink && <ButtonLink to="/meal-plans" className="button-cream">View Meal Plans</ButtonLink>}
          </div>
        </div>
      </div>
    </section>
  )
}

export function DeliveryFacts({ areas = false }) {
  return (
    <>
      {DELIVERY_FACTS.map((fact) => <p key={fact}>{fact}</p>)}
      {areas && <p>{DELIVERY_AREA_TEXT} Not sure if we reach you? Message us on WhatsApp.</p>}
    </>
  )
}

export function KitchenAddress() {
  return (
    <>
      {ADDRESS}.{' '}
      <a className="inline-link" href={GOOGLE_PROFILE_URL} target="_blank" rel="noreferrer">Get directions</a>
    </>
  )
}

export function DeliveryBand({ eyebrow = 'Tiffin near you', title, children }) {
  return (
    <section className="delivery-band">
      <div className="shell delivery-band-inner">
        <div className="delivery-band-icon" aria-hidden="true"><MapPin /></div>
        <div className="delivery-band-copy">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2>{title}</h2>
          {children}
        </div>
        <div className="delivery-band-actions">
          <OrderButton>Check my area on WhatsApp</OrderButton>
          <a className="text-link" href={PHONE_HREF}>
            <Phone size={16} aria-hidden="true" /> Or call {CONTACT_PHONE_DISPLAY}
          </a>
        </div>
      </div>
    </section>
  )
}

export function FounderSection({ full = false }) {
  const paragraphs = full ? founderStory : [founderStory[0], founderStory[3], founderStory[4]]

  return (
    <section className="section founder-section">
      <div className="shell founder-grid">
        <div className="founder-photo">
          <Image
            src={photos.founder.src}
            alt={photos.founder.alt}
            placeholder="blur"
            quality={85}
            sizes="(max-width: 760px) 100vw, 480px"
          />
          <div className="promise-note">Pooja Kukreja, co-founder, runs the kitchen</div>
        </div>
        <div className="founder-copy">
          <Eyebrow>Meet the person behind Garam Dibba</Eyebrow>
          <h2>The Person Behind Garam Dibba</h2>
          {paragraphs.map((text, index) => (
            <p className={index === 0 ? 'story-lede' : undefined} key={text.slice(0, 24)}>{text}</p>
          ))}
          <p className="founder-sign">Simple food, made with care and served with love.<br />Pooja Kukreja</p>
          {!full && (
            <Link className="text-link" href="/about">
              Read the full story <ArrowRight size={18} />
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}

export function FaqList({ faqs }) {
  return (
    <div className="faq-list">
      {faqs.map(({ q, a }) => (
        <details className="faq-item" key={q}>
          <summary>
            <span>{q}</span>
            <ChevronDown aria-hidden="true" />
          </summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  )
}

export function FaqSection({ faqs, title = 'Frequently Asked Questions' }) {
  return (
    <section className="section shell faq-section">
      <div className="story-title">
        <Eyebrow>Good to know</Eyebrow>
        <h2>{title}</h2>
      </div>
      <FaqList faqs={faqs} />
      <JsonLd data={faqSchema(faqs)} />
    </section>
  )
}

export function HowSteps({ title = 'From menu to dibba in three taps.', eyebrow = 'Ordering, sorted' }) {
  return (
    <section className="how-section">
      <div className="shell">
        <div className="section-heading centered-heading">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2>{title}</h2>
        </div>
        <div className="how-grid">
          <article>
            <span>1</span>
            <Utensils />
            <h3>Pick your meal</h3>
            <p>Choose a protein bowl, a North Indian lunch or dinner.</p>
          </article>
          <ChevronRight className="how-arrow" />
          <article>
            <span>2</span>
            <CalendarDays />
            <h3>Choose your plan</h3>
            <p>Lunch, dinner, a combo of both, or protein bowls, Monday to Saturday.</p>
          </article>
          <ChevronRight className="how-arrow" />
          <article>
            <span>3</span>
            <MessageCircle />
            <h3>Order</h3>
            <p>Order lunch and bowls online, or send “MENU” on WhatsApp for anything, including dinner.</p>
          </article>
        </div>
      </div>
    </section>
  )
}

// Monday to Saturday lunch dishes for one week. Swipeable on phones.
export function WeekMenu({ week, limit }) {
  return (
    <div className="week-menu">
      {northIndianMenu[week].slice(0, limit).map((item) => (
        <article className="teaser-card" key={item.day}>
          <span className="teaser-day">{item.day}</span>
          <h3>{item.main}</h3>
          <p>{item.veg}</p>
          <div className="teaser-sides">{item.sides}</div>
        </article>
      ))}
    </div>
  )
}

export function CallToAction({ title = 'Ready for a proper meal?', helper }) {
  return (
    <section className="cta-section">
      <div className="shell cta-inner">
        <div>
          <Eyebrow light>Garam hai. Ghar jaisa hai.</Eyebrow>
          <p className="eyebrow-helper"><Helper>Hot, and just like home.</Helper></p>
          <h2>{title}</h2>
          {helper && <Helper>{helper}</Helper>}
          <p>
            Send us “MENU” on WhatsApp for the full lunch and dinner menu, or call us on{' '}
            <a href={PHONE_HREF}>{CONTACT_PHONE_DISPLAY}</a>.
          </p>
        </div>
        <div className="cta-buttons">
          <OrderOnlineButton className="button-cream" />
          <OrderButton />
        </div>
      </div>
    </section>
  )
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div className="footer-brand">
          <BrandMark />
          <p>Ghar ka khana. Tiffin mein.</p>
          <Helper>Home food, in a tiffin.</Helper>
          <span>Vegetarian tiffin service in Dehradun.</span>
          <address>
            {ADDRESS}<br />
            <a href={GOOGLE_PROFILE_URL} target="_blank" rel="noreferrer">Find us on Google</a>
          </address>
          <span>{KITCHEN_HOURS}</span>
          {BUSINESS.fssai && <span>FSSAI Lic. No. {BUSINESS.fssai}</span>}
          {BUSINESS.gstin && <span>GSTIN {BUSINESS.gstin}</span>}
          <SocialLinks />
        </div>
        <div className="footer-links">
          <p>Explore</p>
          <Link href="/menu">Menu</Link>
          <Link href="/dinner">Dinner</Link>
          <Link href="/meal-plans">Meal plans</Link>
          <Link href="/nutrition">Nutrition</Link>
          <MenuPdfLink className="" />
          <Link href="/about">Our story</Link>
          <Link href="/contact">Contact</Link>
        </div>
        <div className="footer-links">
          <p>Tiffin in Dehradun</p>
          <Link href="/tiffin-service-dehradun">Tiffin service Dehradun</Link>
          <Link href="/tiffin-delivery-dehradun">Tiffin delivery</Link>
          <Link href="/tiffin-near-it-park-dehradun">Tiffin near IT Park</Link>
          <Link href="/office-lunch-delivery-dehradun">Office lunch delivery</Link>
          <Link href="/vegetarian-tiffin-dehradun">Vegetarian tiffin</Link>
          <Link href="/healthy-tiffin-dehradun">Healthy tiffin</Link>
        </div>
        <div className="footer-links">
          <p>Hungry?</p>
          <Link href="/order">Order online</Link>
          <a href={whatsappHref()} target="_blank" rel="noreferrer">WhatsApp &apos;MENU&apos;</a>
          <a href={PHONE_HREF}>{CONTACT_PHONE_DISPLAY}</a>
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          <a className="footer-review" href={GOOGLE_REVIEW_URL} target="_blank" rel="noreferrer">
            <Star size={15} aria-hidden="true" /> Leave us a review
          </a>
        </div>
        <div className="footer-links">
          <p>Policies</p>
          <Link href="/refund-policy">Refund &amp; cancellation</Link>
          <Link href="/delivery-policy">Delivery policy</Link>
          <Link href="/terms">Terms of service</Link>
          <Link href="/privacy">Privacy policy</Link>
        </div>
      </div>
      <div className="shell footer-bottom">
        <span>© {new Date().getFullYear()} Garam Dibba, Dehradun</span>
        <span>Made with warmth, served with character. 🍱</span>
      </div>
    </footer>
  )
}

export function WhatsAppFloat() {
  return (
    <a
      className="whatsapp-float"
      href={whatsappHref()}
      target="_blank"
      rel="noreferrer"
      aria-label="Get the Garam Dibba menu on WhatsApp"
    >
      <MessageCircle aria-hidden="true" />
      <span>WhatsApp &apos;MENU&apos;</span>
    </a>
  )
}
