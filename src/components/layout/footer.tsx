import { siteConfig } from '@/config/site'
import { Container } from './container'

const links = [
  { href: '/support', label: 'Support' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/support#delete-account', label: 'Delete my data' },
  { href: '/press', label: 'Press' },
  { href: `mailto:${siteConfig.email}`, label: siteConfig.email },
]

export function Footer() {
  return (
    <footer className="bg-abyss text-white">
      <div className="rope" />
      <Container className="py-10">
        <nav aria-label="Footer">
          <ul className="-mx-2 flex flex-wrap gap-x-4 gap-y-1">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="footer-link">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <p className="text-foam/80 mt-6 text-sm leading-relaxed">
          © 2026 {siteConfig.owner}. Google Play is a trademark of Google LLC. App Store and iPhone
          are trademarks of Apple Inc.
        </p>
      </Container>
    </footer>
  )
}
