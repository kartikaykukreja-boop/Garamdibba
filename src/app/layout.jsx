import SiteHeader from '../SiteHeader.jsx'
import MobileDock from '../MobileDock.jsx'
import Tracking from '../Tracking.jsx'
import { SiteFooter, WhatsAppFloat } from '../site.jsx'
import { JsonLd } from '../seo.jsx'
import { SITE_URL, businessSchema } from '../siteData.js'
import '../index.css'
import '../App.css'
import '../portal.css'
import '../policy.css'
import '../order-flow.css'

const GTM_ID = 'GTM-TGC3CS7R'

export const metadata = {
  metadataBase: new URL(SITE_URL),
  icons: { icon: '/favicon.svg' },
}

export const viewport = {
  themeColor: '#AD2517',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        {/* Keeps a dismissed announcement bar hidden without a flash. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem('announcement')==='off')document.documentElement.dataset.announcement='off'}catch(e){}`,
          }}
        />
        {/* Google Tag Manager */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');`,
          }}
        />
        {/* End Google Tag Manager */}
      </head>
      <body>
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        {/* End Google Tag Manager (noscript) */}
        <SiteHeader />
        {children}
        <SiteFooter />
        <WhatsAppFloat />
        <MobileDock />
        <Tracking />
        <JsonLd data={businessSchema} />
      </body>
    </html>
  )
}
