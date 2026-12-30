'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarDays,
  Candy,
  Check,
  CreditCard,
  CupSoda,
  DoorOpen,
  Leaf,
  Lock,
  MapPin,
  Minus,
  Phone,
  Plus,
  ShieldCheck,
  Soup,
  Repeat,
  TriangleAlert,
  Truck,
  UtensilsCrossed,
} from 'lucide-react'
import AddressPicker from '../../components/AddressPicker.jsx'
import CutoffCountdown from '../../components/CutoffCountdown.jsx'
import { useNextOrderable } from '../../components/useNextOrderable.js'
import LoginForm from '../login/LoginForm.jsx'
import { ALLERGENS_VERIFIED, MENUS, TEST_ITEM, bowlAllergens, conflicts, dishFor, isTestItem, plansForMeal } from '../../lib/catalog.js'
import { MAX_LINES, MAX_PER_ITEM, SINGLE, linesForItems, planForTerm, quoteBasket, singlePrice } from '../../lib/basket.js'
import { addDays, canOrderFor, earliestDate, formatDate, friendlyDate, isOpenDay, todayIST, weekday } from '../../lib/dates.js'
import { slotOptions } from '../../lib/slots.js'
import {
  ALLERGENS,
  DEFAULT_HANDOFF,
  FREE_DELIVERY_KM,
  FREE_DELIVERY_MIN_MEALS,
  FREE_DELIVERY_ORDER_VALUE,
  HANDOFFS,
  MAX_DELIVERY_KM,
  MEALS,
  MEAL_ORDER,
  PREFERENCES,
  PRICES_INCLUDE_GST,
  SUNDAY_CLOSED,
  deliveryFeeFor,
  slotLabel,
} from '../../lib/rules.js'
import { normalisePhone } from '../../lib/validate.js'
import { bowls, whatsappHref } from '../../siteData.js'
import { bowlImages } from '../../images.js'
import { dishImage, menuImages } from '../../dishImages.js'
import { boxNutritionForDate } from '../../nutrition.js'
import { nutritionSummary } from '../../nutritionData.js'
import { checkLocation, createOrder, getCheckoutProfile, getSlotLoad, joinWaitlist } from './actions.js'
import { confirmPayment } from '../../lib/actions/payment.js'
import { openRazorpay } from '../../lib/razorpayCheckout.js'

const rupees = (n) => `₹${Number(n ?? 0).toLocaleString('en-IN')}`
const DRAFT_KEY = 'gd-order-draft-v2'
const STEPS = [
  { id: 'plan', label: 'Plan' },
  { id: 'menu', label: 'Day & food' },
  { id: 'location', label: 'Address' },
  { id: 'schedule', label: 'Time' },
  { id: 'basket', label: 'Basket' },
  { id: 'details', label: 'Details' },
  { id: 'review', label: 'Pay' },
]
const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const ALL_WEEKDAYS = SUNDAY_CLOSED ? [1, 2, 3, 4, 5, 6] : [0, 1, 2, 3, 4, 5, 6]
const TERM_LABEL = { '1-day': 'Daily', '3-day': '3-Day', '1-week': 'Weekly', '2-week': '2-Week', '4-week': '4-Week' }
const itemKey = (item) => `${item.menu}|${item.bowlSlug ?? ''}`
const itemName = (item) => (isTestItem(item) ? TEST_ITEM.name : item.menu === 'north_indian' ? 'Everyday Dabba' : bowls.find((b) => b.slug === item.bowlSlug)?.name ?? 'Bowl of the day')
const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
const EXTRA_ICON = { food: Soup, drink: CupSoda, sweet: Candy }

function readDraft() {
  try {
    const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? 'null')
    if (!draft || Date.now() - draft.savedAt > 2 * 864e5) return null
    return draft
  } catch {
    return null
  }
}
function writeDraft(draft) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...draft, savedAt: Date.now() }))
  } catch {
    // Private mode or storage blocked: the order still works, it just isn't remembered.
  }
}
function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY)
  } catch {
    // ignore
  }
}

// crypto.randomUUID only exists on https pages; getRandomValues works everywhere.
const newCheckoutKey = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')

const emptyDetails = (saved) => ({
  name: saved?.name ?? '',
  phone: saved?.phone ?? '',
  addressLine: saved?.addressLine ?? '',
  landmark: saved?.landmark ?? '',
  deliveryNote: saved?.deliveryNote ?? '',
  deliveryContact: saved?.deliveryContact ?? '',
  allergies: saved?.allergies ?? [],
  allergyOther: saved?.allergyOther ?? '',
  preferences: saved?.preferences ?? [],
  handoff: saved?.handoff ?? DEFAULT_HANDOFF,
  isOffice: saved?.isOffice ?? false,
  receptionOk: saved?.receptionOk ?? true,
})

function detailsProblem(d) {
  if (d.name.trim().length < 2) return 'Please enter your name.'
  if (!normalisePhone(d.phone)) return 'Please enter a valid 10-digit mobile number.'
  if (d.addressLine.trim().length < 5) return 'Please enter your full address: flat/house, building, street.'
  if (d.deliveryContact && !normalisePhone(d.deliveryContact)) return 'The delivery contact must be a 10-digit mobile number.'
  if (d.isOffice && !d.receptionOk && (!d.handoff.startsWith('call_') || !normalisePhone(d.deliveryContact))) {
    return 'Your building doesn’t accept food at reception, so please choose “Call me first” and add a delivery contact.'
  }
  return null
}

export default function OrderFlow({ kitchen, radiusKm, closed, extrasCatalog, saved, initial, testItem }) {
  const router = useRouter()
  const next = useNextOrderable(closed)
  const savedLocationOk = Boolean(saved?.point && saved.roadKm != null && saved.roadKm <= MAX_DELIVERY_KM)

  // ── Order state ────────────────────────────────────────────
  const [step, setStep] = useState('plan')
  const [point, setPoint] = useState(saved?.point ?? null)
  const [loc, setLoc] = useState(
    savedLocationOk ? { status: 'ok', km: saved.roadKm, fee: deliveryFeeFor(saved.roadKm), far: saved.roadKm > FREE_DELIVERY_KM } : { status: 'idle' },
  )
  const [addressHint, setAddressHint] = useState('')
  // `once` keeps an item out of the repeating plan selected at the start.
  const [items, setItems] = useState(initial.items ?? [])
  const [pickedTerm, setTerm] = useState(initial.term ?? null)
  // Meal follows the live cutoff (lunch → dinner → tomorrow) unless a reorder link set it.
  const [meal, setMeal] = useState(initial.meal ?? null)
  const [startDate, setStartDate] = useState(initial.startDate ?? null)
  const [weekdays, setWeekdays] = useState(initial.weekdays?.length ? initial.weekdays : ALL_WEEKDAYS)
  const [slot, setSlot] = useState(initial.slot ?? saved?.defaultSlot ?? null)
  const [extras, setExtras] = useState({})
  const [details, setDetails] = useState(() => emptyDetails(saved))
  const [signedIn, setSignedIn] = useState(Boolean(saved))
  const [company, setCompany] = useState(saved?.company ?? null)
  const [payWith, setPayWith] = useState(saved?.company ? 'company' : 'online')
  const [slotLoad, setSlotLoad] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const checkoutKey = useRef(null) // same key for every retry of this checkout, so it's charged once
  const paying = useRef(false)
  const restored = useRef(false)
  const topRef = useRef(null)

  // Restore an unfinished order (e.g. after signing in by email link), unless a link chose for us.
  useEffect(() => {
    if (restored.current) return
    restored.current = true
    if (initial.fromLink) return
    const draft = readDraft()
    if (!draft) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the saved draft only exists in the browser
    if (draft.point && !savedLocationOk) setPoint(draft.point)
    if (draft.loc?.status === 'ok' && !savedLocationOk) setLoc(draft.loc)
    if (Array.isArray(draft.items)) setItems(draft.items.filter((i) => MENUS[i?.menu] && i.quantity > 0).slice(0, MAX_LINES))
    if (Object.hasOwn(TERM_LABEL, draft.term)) setTerm(draft.term)
    if (MEAL_ORDER.includes(draft.meal)) setMeal(draft.meal)
    if (draft.startDate && draft.startDate >= todayIST()) setStartDate(draft.startDate)
    if (draft.weekdays?.length) setWeekdays(draft.weekdays)
    if (draft.slot) setSlot(draft.slot)
    if (draft.extras) setExtras(draft.extras)
    if (draft.details) setDetails((d) => ({ ...d, ...Object.fromEntries(Object.entries(draft.details).filter(([, v]) => v !== '' && v != null)) }))
    if (draft.flowVersion === 3 && draft.step && STEPS.some((s) => s.id === draft.step)) {
      setStep(draft.step === 'review' ? 'basket' : draft.step)
    }
  }, [initial.fromLink, savedLocationOk])

  useEffect(() => {
    if (!restored.current) return
    writeDraft({ flowVersion: 3, step, point, loc, items, term: pickedTerm, meal, startDate, weekdays, slot, extras, details })
  }, [step, point, loc, items, pickedTerm, meal, startDate, weekdays, slot, extras, details])

  // Default meal and date follow the live cutoff: lunch → tonight's dinner → tomorrow's lunch.
  useEffect(() => {
    if (!next) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the default meal follows the live cutoff clock
    if (!meal) setMeal(next.meal)
    if (!startDate) setStartDate(meal ? earliestDate(meal, next.now, closed) : next.date)
  }, [next, meal, startDate, closed])

  // ── Derived values ─────────────────────────────────────────
  const term = pickedTerm ?? SINGLE
  const isPlan = term !== SINGLE
  const hasRepeat = items.some((item) => !item.once && !isTestItem(item) && planForTerm(item.menu, term, meal))
  const extrasList = useMemo(() => Object.entries(extras).filter(([, qty]) => qty > 0).map(([id, qty]) => ({ id, qty })), [extras])
  const basketLines = useMemo(
    () => (meal && startDate ? linesForItems({ items, term, meal, startDate, weekdays, slot }) : []),
    [items, term, meal, startDate, weekdays, slot],
  )
  const menuExtras = useMemo(
    () => extrasCatalog.filter((x) => !items.length || x.menus.some((m) => items.some((i) => i.menu === m))),
    [extrasCatalog, items],
  )
  const basket = useMemo(
    () =>
      basketLines.length
        ? quoteBasket({ lines: basketLines, allergies: details.allergies, closed, roadKm: loc.km ?? null, extras: extrasList, extrasCatalog })
        : null,
    [basketLines, details.allergies, closed, loc.km, extrasList, extrasCatalog],
  )
  const firstDate = basket?.lines.map((l) => l.quote.schedule[0]?.date).filter(Boolean).sort()[0] ?? startDate
  const load = slotLoad?.date === firstDate && slotLoad.meal === meal ? slotLoad.result : null
  const mealCount = items.reduce((sum, i) => sum + i.quantity, 0)
  const itemImage = (item) => (startDate ? dishImage(item.menu, dishFor(item.menu, startDate, item.bowlSlug, meal)) : menuImages[item.menu])
  const heroImage = items[0] ? itemImage(items[0]) : menuImages.north_indian
  const slots = useMemo(
    () => (meal && firstDate && next ? slotOptions({ meal, date: firstDate, roadKm: loc.km ?? null, load, now: next.now }) : []),
    [meal, firstDate, next, loc.km, load],
  )
  const slotOk = slots.some((s) => s.id === slot && s.available)
  const checkingSlots = ['schedule', 'basket', 'details', 'review'].includes(step)

  // Slot fill for the first delivery date.
  useEffect(() => {
    if (!meal || !firstDate || !checkingSlots) return
    let live = true
    getSlotLoad({ date: firstDate, meal }).then((result) => live && setSlotLoad({ date: firstDate, meal, result }))
    return () => {
      live = false
    }
  }, [meal, firstDate, checkingSlots])

  // Keep the chosen slot valid when the date, meal or distance changes.
  useEffect(() => {
    if (!slots.length) return
    if (!slots.some((s) => s.id === slot && s.available)) {
      const first = slots.find((s) => s.available)
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the slot list changes with the clock and live bookings
      if (first && first.id !== slot) setSlot(first.id)
    }
  }, [slots, slot])

  // ── Location ───────────────────────────────────────────────
  const checkSeq = useRef(0)
  async function onPoint(nextPoint) {
    setPoint(nextPoint)
    setLoc({ status: 'checking' })
    const seq = ++checkSeq.current
    // Wait until the pin settles: nudging it five times asks for one distance, not five.
    await new Promise((resolve) => setTimeout(resolve, 400))
    if (seq !== checkSeq.current) return
    const result = await checkLocation(nextPoint).catch(() => ({ error: 'We couldn’t check that spot. Move the pin slightly to try again.' }))
    if (seq !== checkSeq.current) return
    if (result.error) setLoc({ status: 'error', message: result.error })
    else setLoc({ status: result.ok ? 'ok' : 'out', km: result.km, fee: result.fee, far: result.far, method: result.method })
  }

  // ── Step navigation ────────────────────────────────────────
  const detailsDone = signedIn && !detailsProblem(details)
  const stepIndex = STEPS.findIndex((s) => s.id === step)

  function problemFor(id) {
    if (id === 'plan' && !pickedTerm) return 'Choose a plan to continue.'
    if (id === 'location') {
      if (loc.status === 'checking') return 'Checking your location…'
      if (loc.status !== 'ok') return 'Drop a pin inside our delivery area to continue.'
    }
    if (id === 'menu') {
      if (!meal || !startDate || !canOrderFor(startDate, meal, next?.now ?? new Date(), closed)) return 'Choose an available delivery date.'
      if (!items.length) return 'Add at least one meal to continue.'
      if (isPlan && !hasRepeat) return term === '4-week'
        ? 'The 4-Week plan needs an Everyday Dabba. Add one, or choose a shorter plan for protein bowls.'
        : 'Choose at least one meal for your plan, or switch to Daily.'
    }
    if (id === 'schedule') {
      if (!basket) return 'Pick a date.'
      if (basket.problem) return basket.problem
      if (!canOrderFor(firstDate, meal, next?.now ?? new Date(), closed)) return `Orders for that ${MEALS[meal].label.toLowerCase()} have closed. Pick a later date.`
      if (load?.soldOut && firstDate === todayIST()) return `Sold out for today’s ${MEALS[meal].label.toLowerCase()}. Order for the next meal or tomorrow.`
      if (!slotOk) return 'Pick a delivery slot.'
    }
    if (id === 'details') {
      if (!signedIn) return 'Sign in with your email to continue.'
      return detailsProblem(details)
    }
    return null
  }

  function go(id) {
    setError('')
    setStep(id)
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  function continueFrom(current) {
    const problem = problemFor(current)
    if (problem) return setError(problem)
    const order = STEPS.map((s) => s.id)
    let target = order[order.indexOf(current) + 1]
    if (target === 'location' && loc.status === 'ok') target = 'schedule'
    if (target === 'details' && detailsDone) target = 'review'
    go(target)
  }

  // ── Basket ─────────────────────────────────────────────────
  const quantityOf = (item) => items.find((i) => itemKey(i) === itemKey(item))?.quantity ?? 0

  function setQuantity(item, quantity) {
    setError('')
    const qty = Math.max(0, Math.min(MAX_PER_ITEM, quantity))
    setItems((list) => {
      if (!qty) return list.filter((i) => itemKey(i) !== itemKey(item))
      if (list.some((i) => itemKey(i) === itemKey(item))) return list.map((i) => (itemKey(i) === itemKey(item) ? { ...i, quantity: qty } : i))
      return [...list, { menu: item.menu, bowlSlug: item.bowlSlug ?? '', quantity: qty }]
    })
  }

  const setOnce = (item, once) => setItems((list) => list.map((i) => (itemKey(i) === itemKey(item) ? { ...i, once } : i)))

  // Switching lunch ↔ dinner moves the date on if today's cutoff for that meal has passed.
  function chooseMeal(id) {
    setMeal(id)
    if (next && (!startDate || !canOrderFor(startDate, id, next.now, closed))) setStartDate(earliestDate(id, next.now, closed))
  }

  // Jump back only to steps already reachable.
  function canVisit(id) {
    const order = STEPS.map((s) => s.id)
    return order.slice(0, order.indexOf(id)).every((s) => s === 'details' ? detailsDone || id === 'details' : !problemFor(s))
  }

  async function afterSignIn() {
    setSignedIn(true)
    const profile = await getCheckoutProfile()
    if (!profile) return
    setCompany(profile.company)
    if (profile.company) setPayWith('company')
    setDetails((d) => {
      const merged = { ...d }
      for (const [key, value] of Object.entries(profile)) {
        if (!(key in merged)) continue
        const empty = merged[key] === '' || merged[key] == null || (Array.isArray(merged[key]) && !merged[key].length)
        if (empty && value !== '' && value != null) merged[key] = value
      }
      return merged
    })
  }

  // ── Pay ────────────────────────────────────────────────────
  async function pay() {
    if (paying.current) return // second tap before the button has re-rendered as busy
    for (const id of ['plan', 'menu', 'location', 'schedule', 'details']) {
      const problem = problemFor(id)
      if (problem) {
        go(id)
        return setError(problem)
      }
    }
    if (!basket || !basketLines.length) {
      setError('Your basket is empty. Add a meal first.')
      return go('menu')
    }
    if (basket.problem) return setError(basket.problem)
    setBusy(true)
    setError('')
    paying.current = true
    checkoutKey.current ??= newCheckoutKey()
    let result
    try {
      result = await createOrder({ lines: basketLines, extras: extrasList, lat: point.lat, lng: point.lng, ...details, payWith }, checkoutKey.current)
    } catch {
      result = { error: 'The connection dropped before we got a reply. Tap Pay again: you won’t be charged twice.' }
    } finally {
      paying.current = false
    }
    if (result.newCheckout) checkoutKey.current = null
    if (result.error) {
      setBusy(false)
      setError(result.error)
      if (result.needsLogin) {
        setSignedIn(false)
        go('details')
      }
      return
    }
    if (result.done) {
      clearDraft()
      router.push(`/orders/${result.orderId}?placed=1`)
      return
    }
    try {
      await openRazorpay(result.checkout, {
        onSuccess: async (response) => {
          const confirmed = await confirmPayment(response)
          clearDraft()
          if (confirmed.error) setError(confirmed.error)
          router.push(`/orders/${result.orderId}?placed=1`)
        },
        onDismiss: () => {
          setBusy(false)
          setError('Payment was cancelled, so your order isn’t placed yet. Your basket is saved: tap Pay to try again.')
        },
        onFailure: (message) => setError(`${message} You can try again, or pick another UPI app or card.`),
      })
    } catch {
      setBusy(false)
      setError('We couldn’t open the payment window. Check your internet connection and try again.')
    }
  }

  // ── Render ─────────────────────────────────────────────────
  const mealWord = meal ? MEALS[meal].label.toLowerCase() : 'meal'
  const now = next?.now
  const unsafeNote = (allergens) => {
    const bad = conflicts(allergens, details.allergies)
    return bad.length ? `Contains ${bad.map((a) => ALLERGENS.find((x) => x.id === a)?.label.toLowerCase()).join(', ')}` : ''
  }
  const dabba = startDate ? dishFor('north_indian', startDate, undefined, meal) : null
  const bowlOfDay = startDate ? dishFor('protein_bowl', startDate) : null
  const planLines = basket?.lines.filter((l) => l.quote.plan.boxes > 1) ?? []
  const ctaLabel =
    step === 'review'
      ? busy
        ? 'Opening payment…'
        : payWith === 'company'
          ? `Place order · ${rupees(basket?.total)}`
          : `Pay ${rupees(basket?.total)}`
      : step === 'plan'
        ? 'Choose day & food'
        : step === 'basket'
        ? 'Checkout'
        : 'Continue'

  return (
    <div className="of" ref={topRef}>
      <header className="of-head">
        <div>
          <p className="eyebrow">Order online</p>
          <h1 className="app-title">Build your dibba</h1>
        </div>
        <CutoffCountdown closed={closed} />
      </header>

      <nav className="of-progress" aria-label="Order steps">
        {STEPS.map((s, i) => {
          const done = i < stepIndex
          const reachable = done || canVisit(s.id)
          return (
            <button
              key={s.id}
              type="button"
              className={`${s.id === step ? 'is-current' : ''} ${done ? 'is-done' : ''}`}
              aria-current={s.id === step ? 'step' : undefined}
              disabled={!reachable || busy}
              onClick={() => go(s.id)}
            >
              <span>{done ? <Check size={12} aria-hidden="true" /> : i + 1}</span>
              {s.label}
            </button>
          )
        })}
      </nav>

      <div className="of-layout">
        <div className="of-main">
          {step !== 'plan' && step !== 'location' && loc.status === 'ok' && (
            <button type="button" className="of-locbar" onClick={() => go('location')}>
              <MapPin size={16} aria-hidden="true" />
              <span>
                {details.addressLine || addressHint || 'Your pinned location'} · {loc.km} km
                {' · '}
                {loc.far ? `${rupees(loc.fee)} delivery` : 'Free delivery'}
              </span>
              <b>Change</b>
            </button>
          )}

          {step === 'plan' && (
            <section className="app-card of-step">
              <h2 className="of-title">Choose your meal plan</h2>
              <p className="app-muted">Choose lunch or dinner, then how many days you’d like to order for.</p>
              <div className="app-segment of-meal-toggle" role="radiogroup" aria-label="Meal">
                {MEAL_ORDER.map((id) => (
                  <button key={id} type="button" role="radio" aria-checked={meal === id} className={meal === id ? 'is-active' : ''} onClick={() => chooseMeal(id)}>
                    {MEALS[id].label}
                  </button>
                ))}
              </div>
              <div className="of-plan-grid" role="radiogroup" aria-label="Plan length">
                {plansForMeal('north_indian', meal).map((plan) => {
                  const bowl = planForTerm('protein_bowl', plan.term, meal)
                  return (
                    <button key={plan.term} type="button" role="radio" aria-checked={pickedTerm === plan.term} className={`of-plan ${pickedTerm === plan.term ? 'is-active' : ''}`} onClick={() => { setError(''); setTerm(plan.term) }}>
                      <strong>{TERM_LABEL[plan.term]}</strong>
                      <span className="of-plan-meta">{count(plan.boxes, 'delivery day')}</span>
                      <span>Everyday Dabba <b>{rupees(plan.total)}</b></span>
                      {bowl && <span>Protein Bowl <b>{rupees(bowl.total)}</b></span>}
                    </button>
                  )
                })}
              </div>
              <p className="app-hint">Prices are for one box or bowl on each delivery day. We deliver Monday to Saturday.</p>
              <Link className="text-link" href="/meal-plans#combo">See lunch + dinner combo plans</Link>
            </section>
          )}

          {step === 'location' && (
            <section className="app-card of-step">
              <h2 className="of-title">Where should we bring your dibba?</h2>
              <p className="app-muted">
                Drop a pin or search your address. We deliver within {MAX_DELIVERY_KM} km of our kitchen at Doon IT Park.
                Free delivery up to {FREE_DELIVERY_KM} km.
              </p>
              <AddressPicker
                kitchen={kitchen}
                radiusKm={radiusKm}
                point={point}
                onPointChange={onPoint}
                onAddressSuggestion={(label) => {
                  setAddressHint(label)
                  setDetails((d) => (d.addressLine ? d : { ...d, addressLine: label }))
                }}
                hideCheck
              />
              <LocationVerdict loc={loc} />
              {loc.status === 'out' && <Waitlist point={point} address={addressHint} defaults={details} />}
            </section>
          )}

          {step === 'menu' && (
            <section className="app-card of-step">
              <h2 className="of-title">Choose your delivery day</h2>
              <p className="app-muted">{MEALS[meal]?.label} · {TERM_LABEL[term]}{isPlan ? ' plan' : ' order'} <button type="button" className="app-linkbutton" onClick={() => go('plan')}>Change plan</button></p>
              <DateChips meal={meal} value={startDate} onChange={setStartDate} closed={closed} now={now} />

              <h3 className="of-subtitle">Everyday Dabba</h3>
              <p className="app-hint">{isPlan ? 'The kitchen serves the scheduled dish each day. This is the dish for your selected start date.' : 'This is the Everyday Dabba for the date you picked. Choose how many you need.'}</p>
              <MenuItem
                wide
                item={{ menu: 'north_indian' }}
                image={dabba ? dishImage('north_indian', dabba) : menuImages.north_indian}
                name={dabba ? dabba.name : 'Everyday Dabba'}
                note={dabba?.sides ?? MENUS.north_indian.blurb}
                nutrition={dabba ? boxNutritionForDate(meal, startDate) : null}
                price={planForTerm('north_indian', term, meal).price}
                warning={dabba ? unsafeNote(dabba.allergens) : ''}
                quantity={quantityOf({ menu: 'north_indian' })}
                setQuantity={setQuantity}
              />

              <h3 className="of-subtitle">Protein Bowls</h3>
              <p className="app-hint">{planForTerm('protein_bowl', term, meal)
                ? 'Pick any of the available bowls and choose the quantity you want.'
                : 'Protein Bowl plans go up to 2-Week. You can add bowls once with the first delivery of your 4-Week Dabba plan.'}</p>
              <div className="of-item-grid">
                {bowls.filter((b) => !b.onRequest).map((b) => (
                  <MenuItem
                    key={b.slug}
                    item={{ menu: 'protein_bowl', bowlSlug: b.slug }}
                    image={bowlImages[b.slug]}
                    name={b.name}
                    nutrition={b.nutrition}
                    price={(planForTerm('protein_bowl', term, meal) ?? planForTerm('protein_bowl', SINGLE, meal)).price}
                    warning={unsafeNote(bowlAllergens(b.slug))}
                    quantity={quantityOf({ menu: 'protein_bowl', bowlSlug: b.slug })}
                    setQuantity={setQuantity}
                  />
                ))}
                <MenuItem
                  item={{ menu: 'protein_bowl' }}
                  image={bowlOfDay ? dishImage('protein_bowl', bowlOfDay) : menuImages.protein_bowl}
                  name="Bowl of the day"
                  note={bowlOfDay ? `${bowlOfDay.name.replace(' Bowl', '')} that day, different daily on a plan` : 'A different bowl each day'}
                  nutrition={bowls.find(({ slug }) => slug === bowlOfDay?.bowlSlug)?.nutrition}
                  price={(planForTerm('protein_bowl', term, meal) ?? planForTerm('protein_bowl', SINGLE, meal)).price}
                  warning={bowlOfDay ? unsafeNote(bowlOfDay.allergens) : ''}
                  quantity={quantityOf({ menu: 'protein_bowl' })}
                  setQuantity={setQuantity}
                />
              </div>
              {bowls.some((b) => b.onRequest) && <p className="app-hint">Paneer Pasanda is available on request. <a href={whatsappHref('Paneer Pasanda Bowl')} target="_blank" rel="noreferrer">Ask on WhatsApp</a>.</p>}
              {testItem && (
                <>
                  <h3 className="of-subtitle">For testing only</h3>
                  <div className="of-test-item">
                    <span><strong>{TEST_ITEM.name}</strong><small>Real {rupees(TEST_ITEM.price)} payment, no delivery fee. Not shown on the live website.</small></span>
                    <Quantity name={TEST_ITEM.name} value={quantityOf({ menu: 'protein_bowl', bowlSlug: TEST_ITEM.slug })} onChange={(q) => setQuantity({ menu: 'protein_bowl', bowlSlug: TEST_ITEM.slug }, q)} />
                  </div>
                </>
              )}
              <p className="app-hint">Seasonal sabzi may change based on freshness.</p>
            </section>
          )}

          {/* 3 · Schedule */}
          {step === 'schedule' && (
            <section className="app-card of-step">
              <h2 className="of-title">Choose a delivery time</h2>
              <p className="app-muted">{MEALS[meal]?.label} · {formatDate(firstDate)} <button type="button" className="app-linkbutton" onClick={() => go('menu')}>Change day</button></p>

              <h3 className="of-subtitle">Delivery slot</h3>
              {load?.soldOut && firstDate === todayIST() ? (
                <p className="app-alert app-alert-error">Sold out for today’s {mealWord}. Order for the next meal or tomorrow.</p>
              ) : (
                <div className="of-slots" role="radiogroup" aria-label="Delivery slot">
                  {slots.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      role="radio"
                      aria-checked={slot === s.id}
                      disabled={!s.available}
                      className={slot === s.id ? 'is-active' : ''}
                      onClick={() => setSlot(s.id)}
                    >
                      {s.label}
                      {s.full && <small>Full</small>}
                    </button>
                  ))}
                </div>
              )}
              {slots[0]?.late && <p className="app-hint">Ordered now? Arrives {slots.map((s) => s.label).join(' or ')}.</p>}
              {loc.far && <p className="app-hint">Your area gets the later slots so our riders can plan the route.</p>}

              {basket && !basket.problem && startDate && (
                <div className="of-schedule">
                  <p>
                    <CalendarDays size={16} aria-hidden="true" />
                    <span><b>{formatDate(firstDate, { weekday: 'long', day: 'numeric', month: 'short' })}</b> · {slotLabel(meal, slot)}</span>
                  </p>
                </div>
              )}
              {isPlan && <PlanSchedule
                items={items.filter((item) => !isTestItem(item) && planForTerm(item.menu, term, meal))}
                setOnce={setOnce}
                weekdays={weekdays}
                setWeekdays={setWeekdays}
                lines={planLines}
              />}
              {basket?.problem && <p className="app-alert app-alert-error"><TriangleAlert size={16} aria-hidden="true" /> {basket.problem}</p>}
            </section>
          )}

          {/* 4 · Basket and add-ons */}
          {step === 'basket' && (
            <section className="app-card of-step">
              <h2 className="of-title">Your basket</h2>
              <ul className="of-basket">
                {items.map((item, index) => {
                  const quote = basket?.lines[index]?.quote
                  return <li key={itemKey(item)}>
                    <span className="of-basket-photo"><Image src={itemImage(item)} alt="" fill sizes="96px" placeholder="blur" /></span>
                    <span className="of-basket-copy">
                      <strong>{itemName(item)}</strong>
                      <small>
                        {item.menu === 'north_indian' && dabba ? `${dabba.name} · ` : !item.bowlSlug && bowlOfDay && item.menu === 'protein_bowl' ? `${bowlOfDay.name} · ` : ''}
                        {rupees(quote?.plan.price ?? singlePrice(item, meal))} each{quote?.plan.boxes > 1 && ` × ${quote.plan.boxes} days`}
                      </small>
                    </span>
                    <Quantity small name={itemName(item)} value={item.quantity} onChange={(q) => setQuantity(item, q)} />
                    <b>{rupees(quote?.mealsTotal ?? singlePrice(item, meal) * item.quantity)}</b>
                  </li>
                })}
              </ul>
              {!items.length && <p className="app-muted">Your basket is empty.</p>}
              <button type="button" className="app-linkbutton of-more" onClick={() => go('menu')}>+ Add more meals</button>
              {isPlan && (
                <p className="app-hint"><Repeat size={14} aria-hidden="true" /> The total covers your whole {TERM_LABEL[term]} plan. <button type="button" className="app-linkbutton" onClick={() => go('plan')}>Change plan</button></p>
              )}

              <h2 className="of-title of-title-gap">Anything with that?</h2>
              <p className="app-muted">Optional. Nothing is added unless you tap it. Add-ons come with your first delivery.</p>
              <ExtrasRow title="From our kitchen" items={menuExtras.filter((x) => x.kind === 'food')} extras={extras} setExtras={setExtras} />
              <ExtrasRow title="Thanda chahiye?" note="Something cold, packed chilled away from your hot dibba." items={menuExtras.filter((x) => x.kind === 'drink')} extras={extras} setExtras={setExtras} />
              <ExtrasRow title="Kuch meetha ho jaaye?" note="Something sweet." items={menuExtras.filter((x) => x.kind === 'sweet')} extras={extras} setExtras={setExtras} />
              {!menuExtras.length && <p className="app-muted">No add-ons available right now.</p>}
              {basket && FREE_DELIVERY_ORDER_VALUE != null && basket.chargedDrops > 0 && (
                <FreeDeliveryBar value={basket.mealsTotal + basket.extrasTotal} target={FREE_DELIVERY_ORDER_VALUE} />
              )}
            </section>
          )}

          {/* 5 · Login, profile and preferences */}
          {step === 'details' && (
            <section className="app-card of-step">
              {!signedIn ? (
                <>
                  <h2 className="of-title">Sign in to save your order</h2>
                  <p className="app-muted">No password. We’ll email you a code, and the same code creates your account. Your basket stays as it is.</p>
                  <LoginForm next="/order" onSignedIn={afterSignIn} />
                </>
              ) : (
                <DetailsForm details={details} setDetails={setDetails} />
              )}
            </section>
          )}

          {/* 6 · Review, optional plan, pay */}
          {step === 'review' && basket && (
            <section className="app-card of-step of-review">
              <div className="of-review-hero">
                <Image src={heroImage} alt="" fill sizes="(max-width: 900px) 100vw, 640px" placeholder="blur" />
                <span>
                  <small>{MEALS[meal].label} {friendlyDate(firstDate, now)}, {slotLabel(meal, slot)}</small>
                  <strong>{count(mealCount, 'meal')} in one delivery</strong>
                </span>
              </div>
              <h2 className="of-title">Review and pay</h2>

              <ul className="of-lines">
                {basket.lines.map((line, i) => (
                  <li key={itemKey(items[i])}>
                    <span>
                      {itemName(items[i])} × {line.quantity}
                      <small>
                        {line.quote.plan.boxes > 1 ? `${line.quote.plan.boxes} days × ` : isPlan ? 'Once × ' : ''}{rupees(line.quote.plan.price)}
                        {line.quote.plan.boxes > 1 && <> · last box {formatDate(line.quote.endDate)}, use by {formatDate(line.quote.validUntil)}</>}
                      </small>
                    </span>
                    <b>{rupees(line.quote.mealsTotal)}</b>
                  </li>
                ))}
              </ul>
              <button type="button" className="app-linkbutton of-more" onClick={() => go('menu')}>Change meals</button>

              <h3 className="of-subtitle">Your bill</h3>
              <ul className="of-lines">
                <li><span>Meals<small>{count(basket.meals, 'meal')}{isPlan ? ' in total' : ''}</small></span><b>{rupees(basket.mealsTotal)}</b></li>
                {basket.extras.map((x) => (
                  <li key={x.id}><span>{x.name}{x.qty > 1 ? ` × ${x.qty}` : ''}</span><b>{rupees(x.total)}</b></li>
                ))}
                <li>
                  <span>
                    Delivery
                    <small>
                      {loc.km} km
                      {basket.perDeliveryFee > 0
                        ? basket.chargedDrops
                          ? ` · ${rupees(basket.perDeliveryFee)} × ${basket.chargedDrops} ${basket.chargedDrops === 1 ? 'trip' : 'trips'}${basket.feeWaived ? ' (rest free on your plan)' : ''}`
                          : ' · free on your plan'
                        : ' · free up to 3 km'}
                    </small>
                  </span>
                  <b>{basket.deliveryFee ? rupees(basket.deliveryFee) : 'Free'}</b>
                </li>
                {basket.savings > 0 && <li className="of-line-save"><span>You save with your plan</span><b>{rupees(basket.savings)}</b></li>}
                <li className="of-line-total"><span>Total{PRICES_INCLUDE_GST ? <small>Inclusive of GST</small> : <small>No hidden or extra charges</small>}</span><b>{rupees(basket.total)}</b></li>
              </ul>
              {basket.problem && <p className="app-alert app-alert-error"><TriangleAlert size={16} aria-hidden="true" /> {basket.problem}</p>}

              <dl className="of-facts">
                <div><dt>Where</dt><dd>{details.addressLine}{details.landmark && `, near ${details.landmark}`}</dd></div>
                <div><dt>If we can’t reach you</dt><dd>{HANDOFFS.find((h) => h.id === details.handoff)?.label}</dd></div>
                {(details.allergies.length > 0 || details.allergyOther) && <div><dt>Allergies</dt><dd className="of-allergy">{[...details.allergies.map((a) => ALLERGENS.find((x) => x.id === a)?.label), details.allergyOther].filter(Boolean).join(', ')}</dd></div>}
                {details.deliveryNote && <div><dt>Order note</dt><dd>{details.deliveryNote}</dd></div>}
              </dl>
              <button type="button" className="app-linkbutton" onClick={() => go('details')}>Edit address, allergies or order note</button>

              <ForgotSomething items={menuExtras} extras={extras} setExtras={setExtras} />

              {company && (
                <div className="pay-options" role="radiogroup" aria-label="Payment method">
                  <label className={payWith === 'company' ? 'pay-option is-active' : 'pay-option'}>
                    <input type="radio" name="pay" checked={payWith === 'company'} onChange={() => setPayWith('company')} />
                    <Building2 size={18} aria-hidden="true" />
                    <span>Charge to {company.name}</span>
                  </label>
                  <label className={payWith === 'online' ? 'pay-option is-active' : 'pay-option'}>
                    <input type="radio" name="pay" checked={payWith === 'online'} onChange={() => setPayWith('online')} />
                    <CreditCard size={18} aria-hidden="true" />
                    <span>Pay myself (UPI, card, netbanking)</span>
                  </label>
                </div>
              )}

              <ul className="of-trust">
                <li><Lock size={16} aria-hidden="true" /> Secure payment by Razorpay. UPI, cards, netbanking.</li>
                {isPlan && <li><CalendarDays size={16} aria-hidden="true" /> Skip or pause by 9 pm the day before. Credits are kept.</li>}
                <li><Leaf size={16} aria-hidden="true" /> Cooked fresh the same day. 100% vegetarian.</li>
              </ul>
            </section>
          )}

          {error && <p className="app-alert app-alert-error of-error" role="alert">{error}</p>}

          <div className="of-nav">
            {stepIndex > 0 && (
              <button type="button" className="button button-outline" onClick={() => go(STEPS[stepIndex - 1].id)} disabled={busy}>
                <ArrowLeft size={18} aria-hidden="true" /> Back
              </button>
            )}
          </div>

          <div className="of-bar">
            <div className="of-bar-total">
              {basket ? (
                <>
                  <strong>{rupees(basket.total)}</strong>
                  <small>{count(basket.meals, 'meal')}{loc.status !== 'ok' ? '' : basket.deliveryFee ? ' + delivery' : ' · free delivery'}</small>
                </>
              ) : (
                <small>{STEPS[stepIndex].label}: step {stepIndex + 1} of {STEPS.length}</small>
              )}
            </div>
            {!(step === 'details' && !signedIn) && (
              <button
                type="button"
                className="button of-cta"
                disabled={busy || (step === 'plan' ? !pickedTerm : !items.length) || (step === 'location' && loc.status !== 'ok')}
                onClick={() => (step === 'review' ? pay() : continueFrom(step))}
              >
                {step === 'review' && <Lock size={16} aria-hidden="true" />}
                {ctaLabel}
                {step !== 'review' && <ArrowRight size={18} aria-hidden="true" />}
              </button>
            )}
          </div>
        </div>

        <aside className="of-summary app-card" aria-label="Your order">
          <div className="of-summary-photo">
            <Image src={heroImage} alt="" fill sizes="320px" placeholder="blur" />
          </div>
          <p className="of-summary-title">Your basket</p>
          {basket ? (
            <ul className="of-summary-list">
              {items.map((item) => (
                <li key={itemKey(item)}>
                  {item.menu === 'protein_bowl' ? <Soup size={14} aria-hidden="true" /> : <UtensilsCrossed size={14} aria-hidden="true" />}
                  <span>{itemName(item)} × {item.quantity}</span>
                </li>
              ))}
              {basket.extras.map((x) => <li key={x.id}><Plus size={14} aria-hidden="true" /><span>{x.name} × {x.qty}</span></li>)}
              <li><CalendarDays size={14} aria-hidden="true" /><span>{MEALS[meal].label}, {friendlyDate(firstDate, now)}{slot && ` · ${slotLabel(meal, slot)}`}</span></li>
              {isPlan && <li><Repeat size={14} aria-hidden="true" /><span>{TERM_LABEL[term]} plan</span></li>}
              {loc.status === 'ok' && <li><Truck size={14} aria-hidden="true" />{basket.deliveryFee ? `${rupees(basket.deliveryFee)} delivery` : 'Free delivery'}</li>}
            </ul>
          ) : (
            <p className="app-muted">Add meals to see your total.</p>
          )}
          {basket && <p className="of-summary-total"><span>Total</span><strong>{rupees(basket.total)}</strong></p>}
          {basket?.savings > 0 && <p className="of-save">You save {rupees(basket.savings)}</p>}
        </aside>
      </div>

    </div>
  )
}

// ── Pieces ───────────────────────────────────────────────────

function LocationVerdict({ loc }) {
  if (loc.status === 'idle') return null
  if (loc.status === 'checking') return <p className="app-alert" role="status">Checking the road distance from our kitchen…</p>
  if (loc.status === 'error') return <p className="app-alert app-alert-error" role="alert">{loc.message}</p>
  if (loc.status === 'out') {
    return (
      <p className="app-alert app-alert-error" role="status">
        Abhi hum yahan tak nahi pahunche 😔 This pin is {loc.km} km away by road and we deliver within {MAX_DELIVERY_KM} km. Leave your number and we’ll tell you the day we do.
      </p>
    )
  }
  return (
    <p className="app-alert app-alert-ok" role="status">
      <Check size={16} aria-hidden="true" /> We deliver here! {loc.km} km by road ·{' '}
      {loc.fee ? (
        <>₹{loc.fee} delivery per box{FREE_DELIVERY_MIN_MEALS != null && <>, free on Weekly plans and longer</>}</>
      ) : (
        <b>Free delivery</b>
      )}
      {loc.method === 'straight' && <small> (approximate)</small>}
    </p>
  )
}

function Waitlist({ point, address, defaults }) {
  const [name, setName] = useState(defaults.name)
  const [phone, setPhone] = useState(defaults.phone)
  const [state, setState] = useState({ busy: false, done: false, error: '' })
  if (state.done) return <p className="app-alert app-alert-ok">Thank you! We’ll WhatsApp you the day we start delivering to your area.</p>
  return (
    <div className="of-waitlist">
      <h3 className="of-subtitle">Join the waitlist</h3>
      <div className="app-grid-2">
        <label className="app-field"><span>Name</span><input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
        <label className="app-field"><span>Mobile number</span><input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="numeric" autoComplete="tel-national" /></label>
      </div>
      {state.error && <p className="app-alert app-alert-error">{state.error}</p>}
      <button
        type="button"
        className="button button-small"
        disabled={state.busy}
        onClick={async () => {
          setState({ busy: true, done: false, error: '' })
          const result = await joinWaitlist({ name, phone, lat: point?.lat, lng: point?.lng, address })
          setState({ busy: false, done: Boolean(result.ok), error: result.error ?? '' })
        }}
      >
        {state.busy ? 'Saving…' : 'Tell me when you deliver here'}
      </button>
    </div>
  )
}

// "+ Add" until the first one is in the basket, then − 2 +.
function Quantity({ name, value, onChange, disabled, small }) {
  if (!value) return <button type="button" className="of-item-add" disabled={disabled} aria-label={`Add ${name}`} onClick={() => onChange(1)}>+ Add</button>
  return (
    <span className={`stepper of-item-qty ${small ? 'is-small' : ''}`}>
      <button type="button" aria-label={`One fewer ${name}`} onClick={() => onChange(value - 1)}><Minus size={16} aria-hidden="true" /></button>
      <output aria-live="polite">{value}</output>
      <button type="button" aria-label={`One more ${name}`} disabled={disabled || value >= MAX_PER_ITEM} onClick={() => onChange(value + 1)}><Plus size={16} aria-hidden="true" /></button>
    </span>
  )
}

function MenuItem({ item, image, name, note, nutrition, price, warning, quantity, setQuantity, wide }) {
  return (
    <article className={`of-item ${wide ? 'is-wide' : 'is-bowl'} ${quantity ? 'is-active' : ''} ${warning ? 'is-unsafe' : ''}`}>
      <span className="of-item-photo">
        <Image src={image} alt="" fill sizes={wide ? '(max-width: 700px) 40vw, 260px' : '(max-width: 700px) 45vw, 220px'} placeholder="blur" />
      </span>
      <div className="of-item-body">
        <strong>{name}</strong>
        {note && <small>{note}</small>}
        {nutrition && <small>{nutritionSummary(nutrition)}</small>}
        {warning && <small className="of-warn"><TriangleAlert size={12} aria-hidden="true" /> {warning}</small>}
        <span className="of-item-foot">
          <b>{rupees(price)}</b>
          <Quantity name={name} value={quantity} disabled={Boolean(warning)} onChange={(q) => setQuantity(item, q)} />
        </span>
      </div>
    </article>
  )
}

function PlanSchedule({ items, setOnce, weekdays, setWeekdays, lines }) {
  const skipped = [...new Set(lines.flatMap((l) => l.quote.skippedForAllergy))].sort()
  const longest = lines[0]?.quote
  const dabbaSchedule = lines.find(({ menu }) => menu === 'north_indian')?.quote.schedule ?? []
  return (
    <div className="of-plan-offer">
      <h3 className="of-subtitle">Your plan schedule</h3>
      {items.length > 1 && (
        <>
          <h4 className="of-minor">Which meals should repeat?</h4>
          <div className="of-chips">
            {items.map((item) => {
              const last = !item.once && items.filter((i) => !i.once).length === 1
              return (
                <label key={itemKey(item)} className={`of-chip ${item.once ? '' : 'is-active'}`}>
                  <input type="checkbox" checked={!item.once} disabled={last} onChange={(e) => setOnce(item, !e.target.checked)} />
                  {itemName(item)} × {item.quantity}
                </label>
              )
            })}
          </div>
          <p className="app-hint">Anything you untick comes once, with the first delivery day you picked.</p>
        </>
      )}
      <h4 className="of-minor">Deliver on</h4>
      <div className="of-days" role="group" aria-label="Delivery days">
        {ALL_WEEKDAYS.map((d) => {
          const on = weekdays.includes(d)
          return (
            <button key={d} type="button" aria-pressed={on} className={on ? 'is-active' : ''} onClick={() => setWeekdays((w) => (on ? (w.length > 1 ? w.filter((x) => x !== d) : w) : [...w, d].sort()))}>
              {DAY_SHORT[d]}
            </button>
          )
        })}
      </div>
      {longest && longest.schedule.length > 0 && (
        <p className="app-hint"><CalendarDays size={14} aria-hidden="true" /> {longest.schedule.length} days, {formatDate(longest.schedule[0].date)} to {formatDate(longest.endDate)}.</p>
      )}
      {dabbaSchedule.length > 0 && (
        <details>
          <summary>See your Everyday Dabba menu by date</summary>
          <ul className="of-lines">
            {dabbaSchedule.map(({ date, item }) => (
              <li key={date}><span>{formatDate(date)}</span><strong>{item.replace('Everyday Dabba: ', '')}</strong></li>
            ))}
          </ul>
        </details>
      )}
      {skipped.length > 0 && <p className="app-hint">Skipped for your allergies (credit kept): {skipped.map((d) => formatDate(d)).join(', ')}.</p>}
    </div>
  )
}

function DateChips({ meal, value, onChange, closed, now }) {
  if (!now) return <div className="of-dates" />
  const chips = []
  for (let i = 0, day = todayIST(now); chips.length < 8 && i < 21; i += 1, day = addDays(day, 1)) {
    if (!isOpenDay(day, closed)) continue
    chips.push({ day, ok: canOrderFor(day, meal, now, closed) })
  }
  const inChips = chips.some((c) => c.day === value)
  return (
    <div className="of-dates" role="radiogroup" aria-label="Date">
      {chips.map(({ day, ok }) => (
        <button key={day} type="button" role="radio" aria-checked={value === day} disabled={!ok} className={value === day ? 'is-active' : ''} onClick={() => onChange(day)}>
          <small>{friendlyDate(day, now) === 'today' ? 'Today' : friendlyDate(day, now) === 'tomorrow' ? 'Tomorrow' : DAY_SHORT[weekday(day)]}</small>
          <b>{formatDate(day, { day: 'numeric', month: 'short' })}</b>
          {!ok && <small>Closed</small>}
        </button>
      ))}
      <label className={`of-date-more ${value && !inChips ? 'is-active' : ''}`}>
        <small>Later</small>
        <input type="date" min={todayIST(now)} max={addDays(todayIST(now), 30)} value={value && !inChips ? value : ''} onChange={(e) => e.target.value && onChange(e.target.value)} aria-label="Pick a later date" />
      </label>
    </div>
  )
}

function ExtraCard({ item, qty, setQty }) {
  const Icon = EXTRA_ICON[item.kind] ?? Soup
  return (
    <div className={`of-extra ${qty ? 'is-active' : ''}`}>
      <span className={`of-extra-icon kind-${item.kind}`}>
        {item.image_url ? <img src={item.image_url} alt="" width={120} height={74} loading="lazy" decoding="async" /> : <Icon size={26} aria-hidden="true" />}
        {item.price < 50 && <em>Under ₹50</em>}
      </span>
      <strong>{item.name}</strong>
      <small>{item.note ?? ''}{item.mrp ? `${item.note ? ' · ' : ''}MRP ₹${item.mrp}` : ''}</small>
      <span className="of-extra-foot">
        <b>{rupees(item.price)}</b>
        {qty ? (
          <span className="of-extra-qty">
            <button type="button" aria-label={`Remove one ${item.name}`} onClick={() => setQty(qty - 1)}><Minus size={14} /></button>
            <output>{qty}</output>
            <button type="button" aria-label={`Add one more ${item.name}`} onClick={() => setQty(Math.min(10, qty + 1))} disabled={item.stock != null && qty >= item.stock}><Plus size={14} /></button>
          </span>
        ) : (
          <button type="button" className="of-add" onClick={() => setQty(1)}>+ Add</button>
        )}
      </span>
    </div>
  )
}

function ExtrasRow({ title, note, items, extras, setExtras }) {
  if (!items.length) return null
  return (
    <div className="of-extras-row">
      <h3 className="of-subtitle">{title}</h3>
      {note && <p className="app-hint">{note}</p>}
      <div className="of-extras-scroll">
        {items.map((item) => (
          <ExtraCard key={item.id} item={item} qty={extras[item.id] ?? 0} setQty={(q) => setExtras((e) => ({ ...e, [item.id]: Math.max(0, q) }))} />
        ))}
      </div>
    </div>
  )
}

function ForgotSomething({ items, extras, setExtras }) {
  const picks = [...items].sort((a, b) => (a.kind === 'food') - (b.kind === 'food')).filter((x) => !extras[x.id]).slice(0, 4)
  if (!picks.length) return null
  return (
    <div className="of-forgot">
      <h3 className="of-subtitle">Forgot something?</h3>
      <div className="of-forgot-row">
        {picks.map((x) => {
          const Icon = EXTRA_ICON[x.kind] ?? Soup
          return (
            <button key={x.id} type="button" onClick={() => setExtras((e) => ({ ...e, [x.id]: 1 }))}>
              <Icon size={18} aria-hidden="true" />
              <span>{x.name}</span>
              <b>+ {rupees(x.price)}</b>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function FreeDeliveryBar({ value, target }) {
  const pct = Math.min(100, Math.round((value / target) * 100))
  return (
    <div className="of-freebar">
      <p>{value >= target ? 'You’ve unlocked free delivery!' : `Add ${rupees(target - value)} more for free delivery`}</p>
      <span><i style={{ width: `${pct}%` }} /></span>
    </div>
  )
}

function DetailsForm({ details, setDetails }) {
  const set = (key) => (e) => setDetails((d) => ({ ...d, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const toggle = (key, id) => setDetails((d) => ({ ...d, [key]: d[key].includes(id) ? d[key].filter((x) => x !== id) : [...d[key], id] }))
  const icons = { call_then_guard: Phone, call_then_door: Phone, door: DoorOpen, guard: ShieldCheck }

  return (
    <div className="of-details">
      <h2 className="of-title">Your details</h2>
      <p className="app-muted">Saved for next time, so your next order takes a few taps.</p>
      <div className="app-grid-2">
        <label className="app-field"><span>Name</span><input value={details.name} onChange={set('name')} autoComplete="name" required /></label>
        <label className="app-field"><span>Mobile number</span><input value={details.phone} onChange={set('phone')} type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit mobile" required /></label>
        <label className="app-field app-span-2"><span>Full address</span><textarea rows={2} value={details.addressLine} onChange={set('addressLine')} placeholder="Flat / house no., building, street, area" required /></label>
        <label className="app-field"><span>Landmark (optional)</span><input value={details.landmark} onChange={set('landmark')} placeholder="Near…" /></label>
        <label className="app-field"><span>Order note (optional)</span><input value={details.deliveryNote} onChange={set('deliveryNote')} maxLength={200} placeholder="For the kitchen or delivery team" /></label>
      </div>

      <label className="of-check-line">
        <input type="checkbox" checked={details.isOffice} onChange={set('isOffice')} />
        <span>This is an office or tech-park address</span>
      </label>
      {details.isOffice && (
        <div className="of-inline-q">
          <span>Does your building accept food at reception?</span>
          <div className="app-segment">
            <button type="button" className={details.receptionOk ? 'is-active' : ''} onClick={() => setDetails((d) => ({ ...d, receptionOk: true }))}>Yes</button>
            <button type="button" className={!details.receptionOk ? 'is-active' : ''} onClick={() => setDetails((d) => ({ ...d, receptionOk: false, handoff: d.handoff.startsWith('call_') ? d.handoff : 'call_then_guard' }))}>No</button>
          </div>
        </div>
      )}

      <fieldset className="of-fieldset">
        <legend>If we can’t reach you, where should we leave your dibba?</legend>
        <p className="app-hint">Hum aapko call karenge, nahi uthaya toh guard bhaiya ke paas chhod denge. (We’ll call you, and if you don’t pick up, we’ll leave it with the guard.)</p>
        <div className="of-handoffs">
          {HANDOFFS.map((h) => {
            const Icon = icons[h.id]
            const blocked = details.isOffice && !details.receptionOk && !h.id.startsWith('call_')
            return (
              <label key={h.id} className={`of-handoff ${details.handoff === h.id ? 'is-active' : ''}`}>
                <input type="radio" name="handoff" checked={details.handoff === h.id} disabled={blocked} onChange={() => setDetails((d) => ({ ...d, handoff: h.id }))} />
                <Icon size={18} aria-hidden="true" />
                <span>{h.label}</span>
              </label>
            )
          })}
        </div>
        <label className="app-field">
          <span>Delivery contact (optional){details.isOffice && !details.receptionOk && ' · required'}</span>
          <input value={details.deliveryContact} onChange={set('deliveryContact')} type="tel" inputMode="numeric" placeholder="A colleague or family member who can collect" />
        </label>
        <p className="app-hint">Once left as per your choice, the meal counts as delivered.</p>
      </fieldset>

      <fieldset className="of-fieldset">
        <legend>Any food allergies?</legend>
        <p className="app-hint">Tell us once and we’ll flag every dish that isn’t safe for you.</p>
        <div className="of-chips">
          {ALLERGENS.map((a) => (
            <label key={a.id} className={`of-chip ${details.allergies.includes(a.id) ? 'is-active is-allergy' : ''}`}>
              <input type="checkbox" checked={details.allergies.includes(a.id)} onChange={() => toggle('allergies', a.id)} />
              {a.label}
            </label>
          ))}
        </div>
        <label className="app-field"><span>Other allergy or ingredient to avoid (optional)</span><input value={details.allergyOther} onChange={set('allergyOther')} maxLength={120} placeholder="Tell the kitchen what to avoid" /></label>
        <p className="of-allergy-note">
          Our kitchen handles dairy, gluten and nuts. We take care to keep your meal safe, but we can’t guarantee zero traces.
          If your allergy is severe, please call us before ordering.
          {!ALLERGENS_VERIFIED && ' Dish allergen details are still being verified by our kitchen.'}
        </p>
      </fieldset>

      <fieldset className="of-fieldset">
        <legend>Preferences (optional)</legend>
        <div className="of-chips">
          {PREFERENCES.map((p) => (
            <label key={p.id} className={`of-chip ${details.preferences.includes(p.id) ? 'is-active' : ''}`}>
              <input type="checkbox" checked={details.preferences.includes(p.id)} onChange={() => toggle('preferences', p.id)} />
              {p.label}
            </label>
          ))}
        </div>
        <p className="app-hint">We print these on your kitchen ticket and try our best, but can’t always guarantee them.</p>
      </fieldset>
    </div>
  )
}
