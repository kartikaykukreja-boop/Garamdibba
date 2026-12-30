import Image from 'next/image'
import NutritionExplorer from '../../NutritionExplorer.jsx'
import { photos } from '../../images.js'
import { buildMetadata } from '../../metadata.js'
import { averageKcal, nutritionSchema, todayKey } from '../../nutrition.js'
import { approximatePortion, bowlProteinRange, nutritionData } from '../../nutritionData.js'
import { JsonLd } from '../../seo.jsx'
import { CONTACT_PHONE_DISPLAY, whatsappHref } from '../../siteData.js'
import '../../nutrition.css'

export const metadata = buildMetadata('/nutrition')

// Rebuilt hourly so today's meal changes on its own.
export const revalidate = 3600

const { boxes, items, isEstimate, disclaimer, version } = nutritionData
const stats = [
  [`~${averageKcal(boxes.lunch)}`, 'avg kcal, lunch box (approx.)'],
  [`~${averageKcal(boxes.dinner)}`, 'avg kcal, dinner box (approx.)'],
  [`${bowlProteinRange().map((grams) => `~${grams}`).join('–')}g`, 'protein per bowl (approx.)'],
]
const updated = new Date(`${version.slice(0, 10)}T00:00:00Z`)
  .toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

export default function NutritionPage() {
  return (
    <main className="nutrition-page">
      <JsonLd data={nutritionSchema} />

      <section className="nutrition-hero">
        <div className="shell nutrition-hero-grid">
          <div>
            <p className="nutrition-kicker">Dibba kholke dekho</p>
            <h1>What&apos;s inside your Garam Dibba</h1>
            <p>
              Calories, protein, carbs, fat and fibre for every lunch, dinner and protein bowl on our menu,
              worked out dish by dish from standard homestyle portions.
            </p>
            <ul className="nutrition-stats">
              {stats.map(([value, label]) => (
                <li key={label}><strong>{value}</strong><span>{label}</span></li>
              ))}
            </ul>
          </div>
          <Image
            src={photos.everydayDabba.src}
            alt={photos.everydayDabba.alt}
            preload
            placeholder="blur"
            quality={85}
            sizes="(max-width: 820px) 92vw, 560px"
          />
        </div>
      </section>

      {isEstimate && (
        <aside className="nutrition-note" aria-label="About these estimates">
          <p className="shell"><strong>Please note:</strong> {disclaimer}</p>
        </aside>
      )}

      <section className="nutrition-section shell">
        <h2>Pick a meal, see the numbers</h2>
        <p className="nutrition-sub">Tap any day to see how each part of the box adds up.</p>
        <NutritionExplorer serverKey={todayKey()} />
      </section>

      <section className="nutrition-section nutrition-base">
        <div className="shell">
          <h2>Every Everyday Dabba starts with these</h2>
          <p className="nutrition-sub">Then the day&apos;s dal and sabzi go on top. Numbers per portion.</p>
          <div className="nutrition-base-grid">
            {[items.rice, items.roti3, items.curd, items.salad].map(({ name, portion, nutrition: n }) => (
              <article key={name}>
                <h3>{name}</h3>
                <strong>~{n.kcal} kcal</strong>
                <p>approx. ~{n.protein} g protein · ~{n.carbs} g carbs · ~{n.fat} g fat · ~{n.fibre} g fibre</p>
                <p>{approximatePortion(portion)}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="nutrition-section shell nutrition-how">
        <div>
          <h2>How we worked it out</h2>
          <ul>
            <li>Each dish is built from its ingredients using Indian (IFCT 2017) and USDA food tables.</li>
            <li>Dal: 1 katori, about 35 g dry dal. Chole, rajma and black chana: 45 g dry.</li>
            <li>Sabzi: about 130–150 g cooked, with about 1 tsp oil. We cook lighter than restaurant recipes.</li>
            <li>Rice: about 135 g cooked. Rotis: 3 thin phulkas, no ghee on top.</li>
            <li>Curd 100 g. Salad 50 g of onion, cucumber, carrot and tomato.</li>
            <li>Carbs include fibre. Iron and calcium are from the ingredients before cooking.</li>
          </ul>
        </div>
        <div>
          <h2>Good to know</h2>
          <ul>
            <li>Seasonal veg changes with the market, so lunch numbers use an average winter mix.</li>
            <li>Protein bowl figures are per bowl, as served.</li>
            <li>Paneer Pasanda bowl is made on request, so it isn&apos;t listed here.</li>
            <li>Allergies or a medical diet? Talk to us before ordering and check with your doctor.</li>
          </ul>
          <p className="nutrition-updated">Nutrition data updated {updated}</p>
        </div>
      </section>

      <section className="nutrition-cta">
        <div className="shell">
          <h2>Aaj ka lunch? Sorted.</h2>
          <p>WhatsApp &apos;MENU&apos; to {CONTACT_PHONE_DISPLAY}</p>
          <a className="button" href={whatsappHref()} target="_blank" rel="noreferrer">Chat on WhatsApp</a>
        </div>
      </section>
    </main>
  )
}
