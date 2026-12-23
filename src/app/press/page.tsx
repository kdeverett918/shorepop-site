import Image from 'next/image'
import { Container } from '@/components/layout/container'
import { PageHead } from '@/components/layout/page-head'
import { mailtoPress, siteConfig } from '@/config/site'
import { pageMetadata } from '@/config/page-metadata'

export const metadata = pageMetadata({
  path: '/press',
  title: 'Press',
  description:
    'Press kit for Shorepop: Tide Lasso: facts, a short description, icon, logo, key art, screens and contact.',
})

const facts = [
  ['Name', siteConfig.gameName],
  ['In the App Store', `${siteConfig.appStoreName}, from version 1.5.0 on`],
  ['Developer', siteConfig.owner],
  ['Android', 'Out now on Google Play'],
  [
    'iPhone and iPad',
    siteConfig.iphoneOut ? 'Out now in the App Store' : 'Comes with version 1.5.0',
  ],
  ['Genre', 'Arcade, one thumb, single player'],
  ['Price', 'Free, with ads and in-app purchases'],
  ['Language', 'English'],
  ['Android package', siteConfig.appId],
  ['iOS bundle', 'com.dizzywalk.shorepop'],
]

const screens = [
  {
    file: '1-loop',
    src: 'loop',
    name: 'The loop',
    alt: 'A blue sailing ship closes its rope around kegs, crystals, chests and crowns beside the dock.',
  },
  {
    file: '2-kegs',
    src: 'kegs',
    name: 'Powder kegs',
    alt: 'A closed rope full of treasure with a powder keg in the middle, under the word Boom.',
  },
  {
    file: '3-boss',
    src: 'boss',
    name: 'The Golden Galleon',
    alt: 'The Golden Galleon caught in the rope, with its cannon lanes marked in pink on the water.',
  },
  {
    file: '4-dock',
    src: 'dock',
    name: 'The harbor',
    alt: 'The harbor page with the dock, a three-masted ship, three upgrades and the Sail button.',
  },
  {
    file: '5-shipyard',
    src: 'shipyard',
    name: 'The Shipyard',
    alt: 'The Shipyard page with six upgrades and the next ship.',
  },
]

const kit = (name: string) => `/press-kit/shorepop-tide-lasso-${name}`

export default function PressPage() {
  return (
    <>
      <PageHead title="Press">
        <p className="mt-4 max-w-2xl text-lg leading-snug sm:text-xl">
          {siteConfig.gameName} is a boat arcade game for one thumb. You circle treasure with a
          golden rope and cross your own wake to pull the haul aboard, while sharks, storms and a
          Golden Galleon try to cut it. Every danger is drawn on the water before it can hit you.
        </p>
        <a href={mailtoPress} className="gold-button mt-6">
          {siteConfig.email}
        </a>
      </PageHead>

      <div className="page-body">
        <Container className="space-y-14 py-10 sm:py-14">
          <section>
            <h2 className="text-3xl leading-tight sm:text-4xl">Facts</h2>
            <dl className="mt-5 grid max-w-3xl text-lg leading-snug sm:grid-cols-[14rem_1fr]">
              {facts.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="pt-3 font-bold sm:border-t-2 sm:border-[#ecd9b6] sm:pb-3">{k}</dt>
                  <dd className="border-b-2 border-[#ecd9b6] pb-3 break-words sm:border-t-2 sm:border-b-0 sm:pt-3">
                    {v}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section>
            <h2 className="text-3xl leading-tight sm:text-4xl">Key art, icon and logo</h2>
            <a href={kit('key-art-landscape.jpg')} download className="mt-5 block rounded-2xl">
              <Image
                src="/img/tide/closing-wide.webp"
                alt="Key art: a captain in a red and white speedboat ropes treasure chests while a shark closes in, beside the logo."
                width={1680}
                height={820}
                loading="lazy"
                className="gold-rim block h-auto w-full"
              />
            </a>
            <div className="mt-6 flex flex-wrap items-center gap-x-10 gap-y-6">
              <Image
                src="/img/tide/icon-320.webp"
                alt="App icon: a speedboat with a golden rope, a treasure chest and a red shark fin."
                width={144}
                height={144}
                loading="lazy"
                className="rounded-[32px]"
              />
              <Image
                src="/img/tide/logo.webp"
                alt="Logo: Shorepop Tide Lasso, golden letters over a ship's wheel and a blue ribbon."
                width={240}
                height={159}
                loading="lazy"
              />
              <ul className="text-lg">
                <li>
                  <a href={kit('key-art-landscape.jpg')} className="link file-link" download>
                    Key art, landscape (JPG, 1024 × 500)
                  </a>
                </li>
                <li>
                  <a href={kit('key-art-portrait.jpg')} className="link file-link" download>
                    Key art, portrait (JPG, 1080 × 1920)
                  </a>
                </li>
                <li>
                  <a href="/icon-512.png" className="link file-link" download>
                    Icon (PNG, 512 × 512)
                  </a>
                </li>
                <li>
                  <a href={kit('logo.png')} className="link file-link" download>
                    Logo (PNG, no background)
                  </a>
                </li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-3xl leading-tight sm:text-4xl">Screens</h2>
            <p className="mt-2 text-lg">
              Real captures from the game, 1080 × 2341. Tap one to download it.
            </p>
            <ul className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
              {screens.map((s) => (
                <li key={s.file}>
                  <a href={kit(`screen-${s.file}.jpg`)} download className="block rounded-2xl">
                    <Image
                      src={`/img/tide/screen-${s.src}.webp`}
                      alt={s.alt}
                      width={480}
                      height={1040}
                      loading="lazy"
                      className="gold-rim block h-auto w-full"
                    />
                    <span className="mt-3 block text-lg leading-tight font-bold">{s.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </Container>
      </div>
    </>
  )
}
