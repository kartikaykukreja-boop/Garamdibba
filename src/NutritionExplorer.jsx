'use client'

import { useState, useSyncExternalStore } from 'react'
import { DAY_NAMES, calorieSplit, todayKey, weekName } from './nutrition.js'
import { approximatePortion, nutritionData } from './nutritionData.js'

const { boxes, bowls, items, menuCycle } = nutritionData
const dinnerDate = new Date(`${menuCycle.dinnerStarts}T00:00:00Z`)
  .toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' })

const subscribe = () => () => {}
const currentKey = () => todayKey()

function Toggle({ label, options, value, onChange, className = '' }) {
  return (
    <div className={`nutrition-toggle ${className}`.trim()} role="group" aria-label={label}>
      {options.map(([id, text]) => (
        <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}>{text}</button>
      ))}
    </div>
  )
}

function NutritionCard({ entry, isToday }) {
  const { nutrition: n } = entry
  const isBowl = !entry.items

  return (
    <article className={`nutrition-card${isBowl ? ' is-bowl' : ''}${isToday ? ' is-today' : ''}`}>
      <p className="nutrition-day">
        {DAY_NAMES[entry.day]}{entry.week && ` · ${weekName(entry.week)}`}
        {isToday && <span className="nutrition-today">Today</span>}
      </p>
      <h3>{entry.title ?? entry.name}</h3>
      <p className="nutrition-kcal">
        <span><strong>~{n.kcal}</strong> kcal</span>
        <span className="nutrition-pill">~{n.protein}g <small>protein</small></span>
      </p>
      <div className="nutrition-bar" aria-hidden="true">
        {calorieSplit(n).map(({ key, percent }) => (
          <span className={`is-${key}`} style={{ width: `${percent}%` }} key={key} />
        ))}
      </div>
      <ul className="nutrition-macros">
        <li><strong>~{n.protein} g</strong> protein</li>
        <li><strong>~{n.carbs} g</strong> carbs</li>
        <li><strong>~{n.fat} g</strong> fat</li>
      </ul>
      <p className="nutrition-micros">
        <span>Fibre ~{n.fibre} g</span>
        <span>Iron ~{n.iron} mg</span>
        <span>Calcium ~{n.calcium} mg</span>
        <span>All values approx.</span>
      </p>
      {!isBowl && (
        <details>
          <summary>What&apos;s in this box</summary>
          <ul className="nutrition-items">
            {entry.items.map((key) => (
              <li key={key}>
                <span>{items[key].name}<small>{approximatePortion(items[key].portion)}</small></span>
                <span>~{items[key].nutrition.kcal} kcal<small>~{items[key].nutrition.protein} g protein</small></span>
              </li>
            ))}
          </ul>
          <p className="nutrition-approx">All values approx.</p>
        </details>
      )}
    </article>
  )
}

// Every card is always in the page, so search engines can read the full menu.
// `serverKey` is what the server picked as today's meal; the browser then corrects it to the minute.
export default function NutritionExplorer({ serverKey }) {
  const [todayMeal, todayWeek, today, dinnerStatus] =
    useSyncExternalStore(subscribe, currentKey, () => serverKey).split('|')
  const dinnerStarted = dinnerStatus === 'yes'
  const [pickedMeal, setMeal] = useState(null)
  const [pickedWeek, setWeek] = useState(null)
  const meal = pickedMeal ?? todayMeal
  const week = pickedWeek ?? todayWeek

  const panels = [
    ...['lunch', 'dinner'].flatMap((m) => menuCycle.weeks.map((w) => ({
      id: `${m}-${w}`,
      entries: boxes[m].filter((box) => box.week === w),
      visible: meal === m && week === w,
      hasToday: w === todayWeek && (m === 'lunch' || dinnerStarted),
    }))),
    { id: 'bowls', entries: bowls, visible: meal === 'bowls', hasToday: true },
  ]

  return (
    <>
      <Toggle
        label="Meal"
        value={meal}
        onChange={setMeal}
        options={[
          ['lunch', 'Lunch box'],
          ['dinner', dinnerStarted ? 'Dinner box' : `Dinner box (from ${dinnerDate})`],
          ['bowls', 'Protein bowls'],
        ]}
      />
      {meal !== 'bowls' && (
        <Toggle
          className="is-weeks"
          label="Week"
          value={week}
          onChange={setWeek}
          options={menuCycle.weeks.map((w) => [w, weekName(w)])}
        />
      )}
      <p className="nutrition-legend">
        <span className="is-protein">Protein</span>
        <span className="is-carbs">Carbs</span>
        <span className="is-fat">Fat</span>
        <span>bar = share of calories</span>
      </p>
      {panels.map(({ id, entries, visible, hasToday }) => (
        <div className="nutrition-grid" key={id} hidden={!visible}>
          {entries.map((entry) => (
            <NutritionCard entry={entry} isToday={hasToday && entry.day === today} key={entry.id} />
          ))}
        </div>
      ))}
    </>
  )
}
