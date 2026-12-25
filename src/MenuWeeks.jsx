'use client'

import { useState } from 'react'
import { Flame, Leaf, Utensils } from 'lucide-react'
import { OrderButton, OrderOnlineButton } from './ui.jsx'

// Both weeks are always in the page, so search engines can read the full two-week menu.
export default function MenuWeeks({ id, menu, notes, thisWeek, seasonalNote, onlinePlan }) {
  const [activeWeek, setActiveWeek] = useState(thisWeek)

  return (
    <>
      <div className="week-switcher" role="tablist" aria-label="Choose menu week">
        {Object.keys(menu).map((week) => (
          <button
            key={week}
            type="button"
            role="tab"
            id={`${id}-${week.replace(' ', '-')}-tab`}
            aria-controls={`${id}-${week.replace(' ', '-')}`}
            aria-selected={activeWeek === week}
            className={activeWeek === week ? 'week-tab is-active' : 'week-tab'}
            onClick={() => setActiveWeek(week)}
          >
            <span>{week}</span>
            <small>{week === thisWeek ? 'On now: ' : ''}{notes[week]}</small>
          </button>
        ))}
      </div>

      {Object.entries(menu).map(([week, days]) => (
        <div
          className="menu-grid"
          role="tabpanel"
          key={week}
          id={`${id}-${week.replace(' ', '-')}`}
          aria-labelledby={`${id}-${week.replace(' ', '-')}-tab`}
          hidden={activeWeek !== week}
        >
          {days.map((item, index) => (
            <article className={item.special ? 'menu-card is-special' : 'menu-card'} key={item.day}>
              <div className="menu-card-top">
                <span className="menu-index">0{index + 1}</span>
                <span className="menu-day">{item.day}</span>
                {item.special && <span className="special-label">Friday favourite</span>}
              </div>
              <div className="menu-main-row">
                <div>
                  <span className="menu-label">{item.veg ? 'Main dish' : 'Tonight’s dal and sabzi'}</span>
                  <h3>{item.main}</h3>
                </div>
                <Flame aria-hidden="true" />
              </div>
              {item.veg && (
                <div className="menu-detail">
                  <span className="menu-label">Served with</span>
                  <p>{item.veg}</p>
                </div>
              )}
              <div className="menu-sides">
                <Utensils size={17} aria-hidden="true" />
                <span>{item.sides}</span>
              </div>
              {onlinePlan ? (
                <OrderOnlineButton className="menu-order-link" plan={onlinePlan}>Order this dibba</OrderOnlineButton>
              ) : (
                <OrderButton className="menu-order-link">Order this dibba</OrderButton>
              )}
            </article>
          ))}
        </div>
      ))}

      <div className="seasonal-note">
        <Leaf aria-hidden="true" />
        <p><strong>A small seasonal note</strong> {seasonalNote}</p>
      </div>
    </>
  )
}
