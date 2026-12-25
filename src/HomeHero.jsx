import { getImageProps } from 'next/image'
import { photos } from './images.js'
import { FROM } from './siteData.js'
import { OrderButton, OrderOnlineButton } from './ui.jsx'

const alt =
  'Smiling Garam Dibba kitchen team member holding a Garam Dibba tiffin box, home-style vegetarian lunch and dinner delivered in Dehradun.'

// One photo, cropped differently for phones and desktops, with live text on top.
export default function HomeHero() {
  const common = { alt, sizes: '100vw', loading: 'eager', fetchPriority: 'high' }
  const { props: { srcSet: mobileSet } } = getImageProps({ ...common, src: photos.heroMobile })
  const { props: desktop } = getImageProps({ ...common, src: photos.heroDesktop })

  return (
    <section className="home-hero">
      <picture>
        <source media="(max-width: 768px)" srcSet={mobileSet} sizes="100vw" width={1080} height={2160} />
        <img {...desktop} alt={alt} />
      </picture>
      <div className="shell home-hero-inner">
        <div className="home-hero-copy">
          <p className="hero-pill">Veg tiffin service · Dehradun</p>
          <p className="hero-kicker">lunch aur dinner? sorted.</p>
          <h1>Homestyle veg tiffin in <em>Dehradun</em></h1>
          <p className="hero-sub hero-sub-mobile">
            Lunch + dinner, Mon–Sat · plans from ₹{FROM.lunch}/box<br />
            Around IT Park &amp; Sahastradhara Road
          </p>
          <p className="hero-sub hero-sub-desktop">
            Dal, sabzi, rice, 3 rotis, curd &amp; salad.<br />
            Delivered around IT Park &amp; Sahastradhara Road.
          </p>
          <div className="hero-labels">
            <p><small>Lunch + dinner · Mon–Sat</small><strong>plans from ₹{FROM.lunch}/box</strong></p>
            <p><small>Dinner · Order by 7 PM</small><strong>delivered by 8 PM</strong></p>
          </div>
        </div>
        <p className="hero-by-eight"><small>Dinner</small><strong>by 8 PM</strong></p>
        <div className="hero-order cta-buttons">
          <OrderOnlineButton className="button-cream" />
          <OrderButton />
        </div>
      </div>
    </section>
  )
}
