import { SOCIAL_LINKS } from './siteData.js'

const icons = {
  instagram: {
    label: 'Instagram',
    path: 'M7.5 2h9A5.5 5.5 0 0 1 22 7.500v9a5.500 5.500 0 0 1-5.500 5.500h-9A5.500 5.500 0 0 1 2 16.500v-9A5.500 5.500 0 0 1 7.500 2Zm0 2A3.500 3.500 0 0 0 4 7.500v9A3.500 3.500 0 0 0 7.500 20h9a3.500 3.500 0 0 0 3.500-3.500v-9A3.500 3.500 0 0 0 16.500 4h-9ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.200-3.400a1.200 1.200 0 1 1 0 2.400 1.200 1.200 0 0 1 0-2.400Z',
  },
  facebook: {
    label: 'Facebook',
    path: 'M13.500 22v-8h2.700l.5-3.300h-3.200V8.600c0-.9.4-1.800 1.800-1.800h1.500V4a17 17 0 0 0-2.600-.2c-2.700 0-4.400 1.600-4.400 4.500v2.400H7V14h2.800v8h3.700Z',
  },
  youtube: {
    label: 'YouTube',
    path: 'M22.500 7.200a2.800 2.800 0 0 0-2-2C18.800 4.700 12 4.700 12 4.700s-6.800 0-8.500.5a2.800 2.800 0 0 0-2 2A29 29 0 0 0 1 12a29 29 0 0 0 .5 4.800 2.800 2.800 0 0 0 2 2c1.700.5 8.500.5 8.500.5s6.800 0 8.500-.5a2.800 2.800 0 0 0 2-2A29 29 0 0 0 23 12a29 29 0 0 0-.5-4.800ZM9.800 15.200V8.800l5.600 3.200-5.600 3.200Z',
  },
  linkedin: {
    label: 'LinkedIn',
    path: 'M5 3.500a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM3.300 9h3.400v11.500H3.300V9Zm5.600 0h3.300v1.600c.5-.9 1.700-1.900 3.400-1.900 3.600 0 4.300 2.400 4.300 5.500v6.300h-3.400v-5.600c0-1.300 0-3-1.900-3s-2.200 1.400-2.200 2.900v5.700H8.900V9Z',
  },
}

export default function SocialLinks() {
  return (
    <ul className="social-links" aria-label="Follow Garam Dibba">
      {Object.entries(SOCIAL_LINKS).map(([id, href]) => (
        <li key={id}>
          <a href={href} target="_blank" rel="noreferrer" aria-label={`Garam Dibba on ${icons[id].label}`}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" fillRule="evenodd" aria-hidden="true">
              <path d={icons[id].path} />
            </svg>
          </a>
        </li>
      ))}
    </ul>
  )
}
