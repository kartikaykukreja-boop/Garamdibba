import CutoffCountdown from '../../components/CutoffCountdown.jsx'
import Image from 'next/image'
import { ArrowDown, ArrowRight, CalendarDays } from 'lucide-react'
import MenuSwitchBar from '../../MenuSwitchBar.jsx'
import MenuWeeks from '../../MenuWeeks.jsx'
import {
  BowlCards,
  ButtonLink,
  CallToAction,
  Eyebrow,
  HeroMosaic,
  HowSteps,
  MenuPdfLink,
  NutritionLink,
  PageHero,
  PhotoFigure,
  PlanGrid,
  ProteinBowlProgram,
  ProteinBowlsHeading,
} from '../../site.jsx'
import { bowlImages, photos } from '../../images.js'
import { DINNER_WEEK_NOTES, LUNCH_WEEK_NOTES, dinnerMenu, menuSchema, northIndianMenu, plans } from '../../siteData.js'
import { currentMenuWeek } from '../../menuWeek.js'
import { JsonLd } from '../../seo.jsx'
import { buildMetadata } from '../../metadata.js'

export const metadata = buildMetadata('/menu')

// Rebuilt hourly so the current menu week changes on its own.
export const revalidate = 3600

const menuChoices = [
  {
    href: '#protein-bowls',
    tag: 'Menu 1',
    title: 'Protein Bowls',
    note: '7 vegetarian bowls, paneer & chickpea',
    image: bowlImages['paneer-lababdar'],
    alt: 'Paneer Lababdar bowl with paneer in a rich onion-tomato gravy beside steamed rice.',
  },
  {
    href: '#north-indian',
    tag: 'Menu 2',
    title: 'North Indian',
    note: '2-week rotating menu, lunch and dinner',
    image: photos.everydayDabba.src,
    alt: photos.everydayDabba.alt,
  },
]

export default function MenuPage() {
  const week = currentMenuWeek()

  return (
    <main>
      <JsonLd data={menuSchema} />
      <PageHero
        eyebrow="Vegetarian tiffin menu"
        title="Vegetarian Tiffin Menu in Dehradun"
        art={<HeroMosaic className="menu-hero-mosaic" />}
        actions={(
          <nav className="menu-choice" aria-label="Choose a menu">
            {menuChoices.map((choice) => (
              <a className="menu-choice-card" href={choice.href} key={choice.href}>
                <span className="menu-choice-photo">
                  <Image
                    src={choice.image}
                    alt={choice.alt}
                    placeholder="blur"
                    sizes="96px"
                  />
                </span>
                <span className="menu-choice-copy">
                  <small>{choice.tag}</small>
                  <strong>{choice.title}</strong>
                  <span>{choice.note}</span>
                </span>
                <ArrowDown className="menu-choice-arrow" size={20} aria-hidden="true" />
              </a>
            ))}
          </nav>
        )}
      >
        <p>
          We have two menus: modern protein bowls, and a homestyle North Indian tiffin for lunch and dinner
          that changes every day.
        </p>
        <p className="hero-links">
          <MenuPdfLink className="hero-pdf-link" />
          <NutritionLink className="hero-pdf-link" />
        </p>
      </PageHero>

      <div className="shell menu-countdown"><CutoffCountdown /></div>

      <div className="menu-switch-zone">
        <MenuSwitchBar />

        <section className="menu-section shell anchor-section menu-anchor theme-bowls" id="protein-bowls">
          <div className="active-week-heading">
            <div>
              <span className="menu-number">Menu 1 of 2</span>
              <ProteinBowlsHeading />
            </div>
            <span className="veg-badge"><span>●</span> Vegetarian menu</span>
          </div>
          <p className="section-sub section-sub-left">
            Four Indian favourites and three modern flavours, each built around paneer or chickpeas and
            packed hot in a Garam Dibba bowl.
          </p>
          <BowlCards />
          <ProteinBowlProgram />
          <a className="menu-next" href="#north-indian">
            <span>
              <small>Menu 2 of 2</small>
              <strong>Also on the menu: North Indian lunch and dinner</strong>
            </span>
            <ArrowDown size={20} aria-hidden="true" />
          </a>
        </section>

        <section className="north-section anchor-section menu-anchor" id="north-indian">
          <div className="shell">
            <div className="north-head">
              <div>
                <span className="menu-number">Menu 2 of 2</span>
                <h2>North Indian Lunch: 2-Week Menu</h2>
                <p>
                  Six homestyle lunches a week, rotating over two weeks. Dal, rajma, kadhi, aloo paratha, pav bhaji and a
                  Friday favourite of makhani dal with paneer, with rice, rotis, curd and salad.
                </p>
              </div>
              <div className="north-photos">
                <PhotoFigure photo={photos.rajmaChawal} sizes="(max-width: 980px) 50vw, 260px" />
                <PhotoFigure photo={photos.alooParatha} sizes="(max-width: 980px) 50vw, 260px" />
              </div>
            </div>

            <MenuWeeks
              id="lunch-weeks"
              onlinePlan="1-day"
              menu={northIndianMenu}
              notes={LUNCH_WEEK_NOTES}
              thisWeek={week}
              seasonalNote="Seasonal vegetables may change based on freshness and availability."
            />

            <div className="protein-plan-block plans-light">
              <div className="section-heading centered-heading">
                <Eyebrow>North Indian lunch plans</Eyebrow>
                <h3>Choose Your North Indian Lunch Plan</h3>
                <p className="section-sub">These prices apply to the North Indian lunch menu and are separate from the dinner and protein bowl plans.</p>
              </div>
              <PlanGrid items={plans} />
              <div className="plans-foot">
                <p>
                  <CalendarDays size={18} aria-hidden="true" />
                  <span><strong>Delivery: Monday–Saturday.</strong> The 1-week plan includes six boxes, with Sunday off.</span>
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="section shell anchor-section menu-anchor" id="dinner">
          <div className="active-week-heading">
            <div>
              <span className="menu-number">North Indian</span>
              <h2>Dinner</h2>
              <p className="section-sub section-sub-flush">
                Dinner: a different homestyle menu every night, same full box. Order by 7 PM, delivered by 8 PM.
              </p>
            </div>
            <ButtonLink to="/dinner">See dinner plans</ButtonLink>
          </div>
          <MenuWeeks
            id="dinner-weeks"
            menu={dinnerMenu}
            notes={DINNER_WEEK_NOTES}
            thisWeek={week}
            seasonalNote="Seasonal vegetables may change based on freshness."
          />
        </section>
      </div>

      <section className="section shell story-grid">
        <div className="story-title">
          <Eyebrow>What’s cooking</Eyebrow>
          <h2>Two menus. Lunch and dinner.</h2>
        </div>
        <div className="story-copy">
          <p className="story-lede">
            Explore the current Garam Dibba menu: seven vegetarian protein bowls with different flavour
            profiles, plus a two-week North Indian menu for lunch and dinner.
          </p>
          <p>
            From Indian favourites like Paneer Pasanda, Paneer Lababdar, Pindi Chole and Tandoori Malai
            Paneer to Hot & Sour Paneer, Tex-Mex and Pesto Paneer, there’s always something new for your dibba.
          </p>
          <p>
            Found something you like? Try a single meal or choose a longer plan for a lower per-box price.
          </p>
          <ButtonLink to="/meal-plans">See Meal Plans & Prices</ButtonLink>
          <a className="text-link menu-top-link" href="#protein-bowls">
            Back to the menus <ArrowRight size={18} />
          </a>
        </div>
      </section>

      <HowSteps />

      <CallToAction title="Aaj ka dibba is calling." helper="Today’s box is calling." />
    </main>
  )
}
