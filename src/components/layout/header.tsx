import Image from 'next/image'
import { PlayButton } from '@/components/play-button'
import { Container } from './container'

export function Header() {
  return (
    <header className="bg-abyss sticky top-0 z-40 text-white">
      <Container className="flex h-16 items-center justify-between gap-2">
        <a href="/" className="flex min-h-11 items-center gap-2 rounded-lg sm:gap-2.5">
          <Image
            src="/img/tide/icon-96.webp"
            alt=""
            width={40}
            height={40}
            loading="eager"
            className="rounded-[10px]"
          />
          <span className="font-display leading-none font-semibold">
            <span className="block text-xl">Shorepop</span>
            <span className="text-gold mt-0.5 block text-sm">Tide Lasso</span>
          </span>
        </a>
        <nav aria-label="Main">
          <ul className="flex items-center gap-1 sm:gap-3">
            <li>
              <a href="/support" className="header-link">
                Support
              </a>
            </li>
            <li className="hidden sm:block">
              <a href="/press" className="header-link">
                Press
              </a>
            </li>
            <li>
              <PlayButton size="small">
                Play free<span className="sr-only"> on Google Play</span>
              </PlayButton>
            </li>
          </ul>
        </nav>
      </Container>
    </header>
  )
}
