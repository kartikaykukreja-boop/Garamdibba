import { ButtonLink, Eyebrow, OrderButton } from '../ui.jsx'

export const metadata = { title: { absolute: 'Page not found | Garam Dibba' } }

export default function NotFound() {
  return (
    <main>
      <section className="not-found shell">
        <Eyebrow>404</Eyebrow>
        <h1>Page not found</h1>
        <p>This dibba is empty. Try the menu or order on WhatsApp.</p>
        <div className="hero-actions">
          <ButtonLink to="/menu" className="button-outline">See the menu</ButtonLink>
          <OrderButton />
        </div>
      </section>
    </main>
  )
}
