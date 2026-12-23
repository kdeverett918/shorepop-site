import Image from 'next/image'
import { Band } from '@/components/band'
import { HeroFilm } from '@/components/hero-film'
import { Container } from '@/components/layout/container'
import { PlayButton } from '@/components/play-button'
import { GameJsonLd } from '@/components/seo/json-ld'
import { pageMetadata } from '@/config/page-metadata'
import { siteConfig } from '@/config/site'

export const metadata = pageMetadata({ path: '/' })

const steps = [
  { icon: 'helm', text: 'Hold and drag to steer.' },
  { icon: 'rope', text: 'Sail a ring around the treasure.' },
  { icon: 'chest', text: 'Cross your own wake to pull it aboard.' },
]

const reefs = [
  {
    src: '/img/tide/reef-storm.webp',
    name: 'Storm Strait',
    text: 'Lightning rings the water first.',
    alt: 'A white circle with a bolt marks the water beside the boat before the lightning strikes.',
  },
  {
    src: '/img/tide/reef-shark.webp',
    name: 'Ice Floe Sound',
    text: 'A shark draws its line, then charges.',
    alt: 'A hammerhead crosses the rope. Pink arrows lead to the circle where its charge will end.',
  },
  {
    src: '/img/tide/reef-whirlpool.webp',
    name: 'Whirlpool Narrows',
    text: 'A ring shows how far it pulls.',
    alt: 'The boat cuts through a whirlpool. A dashed white ring shows how far its pull reaches.',
  },
  {
    src: '/img/tide/reef-kraken.webp',
    name: 'Kraken Trench',
    text: 'The spot glows, then the arm comes up.',
    alt: 'A purple kraken arm rises out of a marked red circle and grabs at the rope behind the boat.',
  },
]

const harbor = [
  { icon: 'shipyard', name: 'Shipyard', text: 'Six upgrades and six ship classes.' },
  { icon: 'fish', name: 'Fishing', text: 'Ten kinds of fish for the galley.' },
  { icon: 'trophy', name: 'Regatta', text: 'A new race for trophies every week.' },
]

function GameIcon({ name, size = 64 }: { name: string; size?: number }) {
  return (
    <Image
      src={`/img/tide/i-${name}.webp`}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      className="shrink-0"
    />
  )
}

export default function HomePage() {
  return (
    <>
      <GameJsonLd />

      <section className="hero">
        <Container className="hero-grid">
          <div className="stage">
            <div className="stage-back" />
            <div className="stage-phone">
              <HeroFilm />
            </div>
            <div className="stage-front" />
          </div>
          <div className="hero-words">
            <h1 className="headline">
              Circle the treasure. <span className="text-gold">Cross your wake.</span>
            </h1>
            <p className="mt-4 max-w-md text-lg leading-snug sm:text-xl">
              Steer your boat with one thumb. Close the loop, and everything inside is yours.
            </p>
            <PlayButton className="mt-6">Get it on Google Play</PlayButton>
            <p className="text-foam mt-3 text-base">
              Free to play. Includes ads and{' '}
              <span className="whitespace-nowrap">in-app purchases.</span>
            </p>
            <p className="mt-4 text-base">
              {siteConfig.iphoneOut ? (
                <>
                  Also on iPhone and iPad:{' '}
                  <a href={siteConfig.appStoreUrl} className="light-link">
                    {siteConfig.appStoreName}
                  </a>
                </>
              ) : (
                <>
                  On iPhone, the boat game comes with version 1.5.0.{' '}
                  <a href="/support#iphone" className="light-link whitespace-nowrap">
                    About the iPhone version
                  </a>
                </>
              )}
            </p>
          </div>
        </Container>
      </section>

      <div className="rope" />

      <Band
        tone="lagoon"
        wide={{ src: '/img/tide/loop-wide.webp', width: 1840, height: 1039 }}
        tall={{ src: '/img/tide/loop-tall.webp', width: 1000, height: 1031 }}
        alt="A blue sailing ship closes its golden rope around powder kegs, crystals, chests and crowns."
      >
        <h2 className="text-4xl leading-tight sm:text-5xl">One loop, one haul</h2>
        <ol className="mt-6 space-y-4">
          {steps.map((s) => (
            <li key={s.icon} className="flex items-center gap-4 text-xl leading-snug font-bold">
              <GameIcon name={s.icon} />
              {s.text}
            </li>
          ))}
        </ol>
        <p className="mt-6 max-w-[19rem] text-lg leading-snug">
          The fuller the loop, the more it pays: up to <strong className="text-gold">12×</strong>{' '}
          for ten or more.
        </p>
      </Band>

      <div className="rope" />

      <section className="bg-abyss py-14 text-white sm:py-20">
        <Container>
          <div className="max-w-2xl">
            <h2 className="text-4xl leading-tight sm:text-5xl">You see every danger coming</h2>
            <p className="text-foam mt-3 text-lg leading-snug sm:text-xl">
              First the mark, then the strike. Turn in time and the haul is still yours.
            </p>
          </div>
          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-4 md:gap-x-6">
            {reefs.map((r) => (
              <li key={r.name}>
                <Image
                  src={r.src}
                  alt={r.alt}
                  width={480}
                  height={480}
                  loading="lazy"
                  className="gold-rim block h-auto w-full"
                />
                <h3 className="text-gold mt-3 text-xl leading-tight">{r.name}</h3>
                <p className="mt-1 text-base leading-snug">{r.text}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <div className="rope" />

      <Band
        tone="storm"
        side="left"
        wide={{ src: '/img/tide/boss-wide.webp', width: 1700, height: 1253 }}
        tall={{ src: '/img/tide/boss-tall.webp', width: 1000, height: 1271 }}
        alt="The Golden Galleon inside a closed rope under the words Galleon cracked. Pink lanes on the water show where its cannons will fire."
      >
        <h2 className="text-4xl leading-tight sm:text-5xl">Then the Golden Galleon turns up</h2>
        <p className="mt-4 text-xl leading-snug">
          Read its cannon lanes, slip between them and rope it again and again until it cracks.
        </p>
      </Band>

      <div className="rope" />

      <Band
        tone="harbor"
        wide={{ src: '/img/tide/harbor.webp', width: 1400, height: 1405 }}
        tall={{ src: '/img/tide/harbor.webp', width: 1400, height: 1405 }}
        alt="The harbor: a wooden dock with an open treasure chest under the Shorepop sign, and a blue three-masted ship in front of it."
      >
        <h2 className="text-4xl leading-tight sm:text-5xl">Come home to your harbor</h2>
        <ul className="mt-6 space-y-4">
          {harbor.map((h) => (
            <li key={h.icon} className="flex items-center gap-4">
              <GameIcon name={h.icon} />
              <span>
                <strong className="font-display block text-xl leading-tight font-semibold">
                  {h.name}
                </strong>
                <span className="text-lg leading-snug">{h.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </Band>

      <section className="closing">
        <picture>
          <source
            media="(min-width: 768px)"
            srcSet="/img/tide/closing-wide.webp"
            width={1680}
            height={820}
          />
          <img
            src="/img/tide/closing-tall.webp"
            width={1000}
            height={1556}
            alt="Shorepop Tide Lasso key art: a captain in a red and white speedboat ropes treasure chests while a shark closes in."
            loading="lazy"
            decoding="async"
            className="closing-picture"
          />
        </picture>
        <div className="closing-words">
          <h2 className="text-3xl leading-tight sm:text-4xl">One reef takes about a minute</h2>
          <PlayButton className="mt-5">Get it on Google Play</PlayButton>
        </div>
      </section>
    </>
  )
}
