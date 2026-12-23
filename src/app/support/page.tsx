import Image from 'next/image'
import { Container } from '@/components/layout/container'
import { PageHead } from '@/components/layout/page-head'
import { mailtoDeletion, mailtoSupport, siteConfig } from '@/config/site'
import { pageMetadata } from '@/config/page-metadata'

export const metadata = pageMetadata({
  path: '/support',
  title: 'Support',
  description:
    'Help for Shorepop: Tide Lasso: how the loop works, hearts, the magnet, sound and motion, ads, purchases, the Harbor Pass, crate odds, progress, screen recording and deleting your data.',
})

const boats = [
  { name: 'RIB Boat', skill: 'Snap Turn', text: 'Turns around on the spot.' },
  { name: 'Wave Jetski', skill: 'Surge Dash', text: 'A short dash, right through sharks.' },
  { name: 'Power Boat', skill: 'Shock-Ram', text: 'An armored charge that stuns.' },
  { name: 'Sailboat', skill: 'Tradewind', text: 'A gust pulls treasure to your rope.' },
  { name: 'Party Boat', skill: 'Fiesta', text: 'Your next loop counts every catch twice.' },
  { name: 'Coastal Skiff', skill: 'Powder Drop', text: 'Drops a powder keg behind you.' },
  { name: 'Catamaran Hydro', skill: 'Twin Wake', text: 'Two ropes at once. Either can close.' },
  {
    name: 'Golden Yacht',
    skill: 'Midas Tide',
    text: 'Touch treasure to catch it, at double value.',
  },
]

const crate = [
  { rarity: 'Common', chance: '60%', gives: '260 coins', later: '260 coins' },
  {
    rarity: 'Rare',
    chance: '25%',
    gives: 'Sailboat or Party Boat, and 200 coins',
    later: '480 coins',
  },
  {
    rarity: 'Epic',
    chance: '12%',
    gives: 'Catamaran Hydro or Coastal Skiff, and 300 coins',
    later: '900 coins',
  },
  { rarity: 'Legendary', chance: '3%', gives: 'Golden Yacht, and 500 coins', later: '1,800 coins' },
]

const groups = [
  {
    id: 'play',
    icon: 'rope',
    title: 'Out on the water',
    items: [
      {
        q: 'How does the loop work?',
        a: (
          <>
            <p>
              Hold and drag to steer. Your boat pulls a golden rope behind it. Sail around the
              treasure and cross your own wake: the loop closes and everything inside comes aboard.
            </p>
            <p>
              The fuller the loop, the more it pays, up to 12× for ten or more. Reach the points
              goal at the top of the screen before the time is up, and the reef is won. On a boss
              reef, the Golden Galleon has to crack as well.
            </p>
          </>
        ),
      },
      {
        q: 'What costs a heart?',
        a: (
          <>
            <p>
              A hit on your boat: a charging shark, a mine, lightning, cannon fire or a kraken arm.
              You start with three hearts. The run ends when the last one or the time is gone. Reef
              1 has no time limit.
            </p>
            <p>
              If something cuts your rope, you lose that loop and your combo. From Reef 6 on, a cut
              rope costs a heart too. A shield takes one hit for you.
            </p>
            <p>
              Hull Plating in the Shipyard adds a heart at level 4 and another at level 8. The meal
              Sailor&apos;s Chowder adds one for a run.
            </p>
          </>
        ),
      },
      {
        q: 'What does the magnet do?',
        a: (
          <>
            <p>
              While it runs, your boat is faster, your loop also takes treasure just outside the
              rope, and every catch scores a quarter more. Lightning and cannon fire cannot hurt you
              during that time.
            </p>
            <p>
              The green MAGNET button offers 12 seconds of it for a video, once you have lost a
              heart or half of the time is gone. You never have to. Some finds on the water start a
              short one by themselves. The Magnet in the Shipyard is something else: an upgrade that
              lets every loop reach a little further, for good.
            </p>
          </>
        ),
      },
      {
        q: 'What can my boat’s skill do?',
        a: (
          <>
            <p>
              From Reef 3 on, every catch charges your boat&apos;s skill. When the round button at
              the bottom right says TAP, tap it, or tap the water twice.
            </p>
            <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
              {boats.map((b, i) => (
                <li key={b.name} className="flex items-center gap-3">
                  <Image
                    src={`/img/tide/i-boat-${i}.webp`}
                    alt=""
                    width={56}
                    height={56}
                    loading="lazy"
                    className="shrink-0"
                  />
                  <span className="leading-snug">
                    <strong>
                      {b.name}: {b.skill}
                    </strong>
                    <br />
                    {b.text}
                  </span>
                </li>
              ))}
            </ul>
          </>
        ),
      },
      {
        q: 'Why is a reef easier after I lose?',
        a: (
          <p>
            On purpose. After a loss, most players get more time on the next try. After two or three
            in a row, the goal drops and there are fewer dangers as well. If you were far from the
            goal, the help is bigger and starts at once. It ends when you win, and no try is ever
            harder than the reef&apos;s normal rules.
          </p>
        ),
      },
    ],
  },
  {
    id: 'settings',
    icon: 'sound',
    title: 'Sound, vibration, motion',
    items: [
      {
        q: 'How do I turn them off?',
        a: (
          <p>
            Tap the gear at the top right of the dock. Music, Sound FX, Haptics and Reduce motion
            each have a switch. During a run, the speaker at the top right turns all sound off and
            on.
          </p>
        ),
      },
    ],
  },
  {
    id: 'purchases',
    icon: 'no-ads',
    title: 'Ads and purchases',
    items: [
      {
        q: 'When does the game show ads?',
        a: (
          <p>
            Never while you sail. After the first reefs, an ad can come up after a win or when you
            come back to the game after a break, and a banner can stand on the pages between runs.
            Before the very first ad after a win, a card tells you about it. Videos for a reward
            only start when you ask for them.
          </p>
        ),
      },
      {
        q: 'How do I remove ads?',
        a: (
          <p>
            Buy No Forced Ads, in Settings or in the Harbor Shop under OFFERS. The price for your
            country stands on the button. Ads you did not ask for are gone after that; videos for a
            reward stay, because you choose them. If the row in the shop says ACTIVE, forced ads are
            already off because of another purchase.
          </p>
        ),
      },
      {
        q: 'How do I restore a purchase?',
        a: (
          <>
            <p>
              Go online with the Google or Apple account you paid with. Then tap RESTORE PURCHASES
              in Settings, or RESTORE at the end of the GEMS tab in the Harbor Shop. No Forced Ads
              and an active Harbor Pass come back. Gems and coins are paid out once, and the stores
              do not hand them out again.
            </p>
            <p>
              Something still missing?{' '}
              <a href={mailtoSupport} className="link">
                Write to us
              </a>{' '}
              with your phone model, the game version and the order number from the store&apos;s
              receipt. Please never send a password, card details or a raw receipt.
            </p>
          </>
        ),
      },
      {
        q: 'How do I get a refund?',
        a: (
          <p>
            Ask the store you bought from: Google Play or Apple handles payments and refunds, and
            decides on them.
          </p>
        ),
      },
    ],
  },
  {
    id: 'pass',
    icon: 'pass',
    title: 'Harbor Pass',
    items: [
      {
        q: 'What is it, and what does it cost?',
        a: (
          <p>
            A monthly subscription. While it is active, you get the premium tiers of the season and
            start every reef with a shield. The PASS tab of the Harbor Shop shows the price for your
            country before you subscribe. It renews every month at that price until you cancel. The
            free tiers stay free for everybody.
          </p>
        ),
      },
      {
        q: 'How do I cancel it?',
        a: (
          <>
            <p>
              <strong>Google Play:</strong> Payments &amp; subscriptions &gt; Subscriptions, before
              it renews.
              <br />
              <strong>iPhone:</strong> Settings &gt; your name &gt; Subscriptions, at least 24 hours
              before it renews.
            </p>
            <p>
              The pass then stays active until the month you paid for ends. Deleting the game or
              your account does not cancel a subscription.
            </p>
          </>
        ),
      },
    ],
  },
  {
    id: 'crates',
    icon: 'crate',
    title: 'Chests and their odds',
    items: [
      {
        q: 'What are the odds in a Blueprint Crate?',
        a: (
          <>
            <p>A crate costs 120 gems. Each one is drawn with these chances:</p>
            <table className="odds">
              <thead>
                <tr>
                  <th scope="col">Rarity</th>
                  <th scope="col">Chance</th>
                  <th scope="col">Gives</th>
                  <th scope="col">Once you own the boats</th>
                </tr>
              </thead>
              <tbody>
                {crate.map((c) => (
                  <tr key={c.rarity}>
                    <th scope="row">{c.rarity}</th>
                    <td>{c.chance}</td>
                    <td data-label="Gives">{c.gives}</td>
                    <td data-label="Once you own the boats">{c.later}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              Ten crates always bring an Epic or better, and forty always bring a Legendary. The
              shop shows the chances and how close you are before you pay.
            </p>
            <p>
              In Brazil and Belgium, and wherever the game cannot tell the country, nothing is
              drawn: the crate always gives 650 coins.
            </p>
          </>
        ),
      },
      {
        q: 'Are the other chests random?',
        a: (
          <p>
            No. The Vault, the Salvage Chest and the tiers of the pass show what is inside before
            you open them.
          </p>
        ),
      },
    ],
  },
  {
    id: 'progress',
    icon: 'chest',
    title: 'Progress and privacy',
    items: [
      {
        q: 'Where is my progress saved?',
        a: (
          <p>
            On your device. We have no cloud save. Your phone&apos;s own backup with Google or Apple
            may keep a copy. Deleting the game deletes the progress on that device.
          </p>
        ),
      },
      {
        q: 'Can I play offline?',
        a: (
          <p>
            Yes, every reef and your harbor. Ads, videos for a reward, purchases, restoring them and
            deleting your account need a connection.
          </p>
        ),
      },
      {
        q: 'Does the game record my screen?',
        a: (
          <>
            <p>
              On Android, yes: a still picture of the game about every three seconds and when the
              page changes, so that we can see where players get stuck. No sound, no ads, no payment
              window and no Delete account page. Recordings are deleted after 14 days; backup copies
              can last up to seven days longer. The iPhone game does not do this.
            </p>
            <p>
              <strong>To stop it:</strong> tap the gear on the dock, then PRIVACY, and turn off
              Share stats. That also erases recordings still waiting on your phone. Where we ask for
              consent, nothing is recorded before you agree. The{' '}
              <a href="/privacy" className="link">
                privacy policy
              </a>{' '}
              has the details.
            </p>
          </>
        ),
      },
      {
        q: 'What do the privacy switches do?',
        a: (
          <p>
            Share stats sends play data and crash reports, and on Android the pictures above. Do not
            sell or share is your opt-out: turn it on to opt out. PRIVACY CHOICES appears where a
            consent form applies and opens it again.
          </p>
        ),
      },
    ],
  },
]

const quickLinks = [
  ...groups.map((g) => ({ id: g.id, icon: g.icon, title: g.title })),
  { id: 'delete-account', icon: 'delete', title: 'Delete my data' },
  { id: 'iphone', icon: 'iphone', title: 'iPhone, version 1.0' },
]

function QuickIcon({ icon }: { icon: string }) {
  if (icon === 'delete' || icon === 'iphone') {
    return (
      <span className="text-gold bg-abyss grid size-10 shrink-0 place-items-center rounded-xl">
        <svg
          viewBox="0 0 24 24"
          width="24"
          height="24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {icon === 'delete' ? (
            <path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 12.5h9l1-12.5M10 11v5M14 11v5" />
          ) : (
            <path d="M8 2.8h8a2 2 0 0 1 2 2v14.4a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4.8a2 2 0 0 1 2-2zM10.5 18h3" />
          )}
        </svg>
      </span>
    )
  }
  return (
    <Image
      src={`/img/tide/i-${icon}.webp`}
      alt=""
      width={40}
      height={40}
      loading="eager"
      className="shrink-0"
    />
  )
}

export default function SupportPage() {
  return (
    <>
      <PageHead title="Support">
        <p className="text-foam mt-4 max-w-2xl text-lg leading-snug sm:text-xl">
          Answers for {siteConfig.gameName}. Yours is not here? Write to us and tell us your phone
          model and what happened. A screenshot helps.
        </p>
        <a href={mailtoSupport} className="gold-button mt-6">
          {siteConfig.email}
        </a>
      </PageHead>

      <div className="page-body">
        <Container className="gap-14 py-10 sm:py-14 lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
          <nav aria-label="On this page" className="lg:sticky lg:top-24 lg:self-start">
            <ul className="grid grid-cols-2 gap-x-3 gap-y-1 md:grid-cols-4 lg:grid-cols-1">
              {quickLinks.map((l) => (
                <li key={l.id}>
                  <a href={`#${l.id}`} className="quick-link">
                    <QuickIcon icon={l.icon} />
                    {l.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-12 max-w-3xl lg:mt-0">
            {groups.map((g) => (
              <section key={g.id} id={g.id} className="mb-12">
                <h2 className="text-3xl leading-tight sm:text-4xl">{g.title}</h2>
                <div className="mt-4">
                  {g.items.map((item) => (
                    <details key={item.q} className="answer">
                      <summary>
                        <h3>{item.q}</h3>
                      </summary>
                      <div className="answer-text">{item.a}</div>
                    </details>
                  ))}
                </div>
              </section>
            ))}

            <section className="mb-12">
              <h2 id="delete-account" className="text-3xl leading-tight sm:text-4xl">
                Delete my account and data
              </h2>
              <div className="long-text mt-4">
                <p>
                  This is how you have your account and data in {siteConfig.gameName}, made by{' '}
                  {siteConfig.owner}, deleted.
                </p>
                <h3>In the game</h3>
                <ol>
                  <li>
                    Tap the gear on the dock, then PRIVACY, then DELETE ACCOUNT. In older versions,
                    Delete account stands in Settings itself.
                  </li>
                  <li>
                    Read the card and send the request while you are connected to the internet.
                  </li>
                  <li>
                    Keep the reference the game shows you: it identifies your request. Then close
                    the game: this device is cleared at the next start.
                  </li>
                </ol>
                <p>
                  This deletes your account, progress, coins, gems and saved purchases for good.
                  Your player session ends, and the deletion of your online records begins. Some of
                  that cleanup may need to be checked and processed by support. We will confirm when
                  it is completed.
                </p>

                <h3>Without the game</h3>
                <p>
                  If you cannot open the game, use an older release or want support emails deleted,
                  write to{' '}
                  <a href={mailtoDeletion} className="link">
                    {siteConfig.email}
                  </a>{' '}
                  with the subject “Shorepop data deletion.” Tell us your platform and the records
                  concerned, and add a player identifier or store order number if you have one. We
                  may need more information to locate records and verify your request.
                </p>

                <h3>What stays</h3>
                <p>
                  Some purchase or other records may be retained for verification, refunds, security
                  or legal obligations. The{' '}
                  <a href="/privacy" className="link">
                    privacy policy
                  </a>{' '}
                  has the full details. Deletion does not cancel a subscription: manage it through
                  Apple or Google.
                </p>

                <h3>Only the data on your device</h3>
                <p>
                  Delete the app to remove local progress, settings and play records. On Android,
                  you can also clear the app&apos;s data in its storage settings. Offloading on iOS
                  keeps your data. Manage any device-backup copies through your Apple or Google
                  settings. This does not delete online records or cancel subscriptions.
                </p>
              </div>
            </section>

            <section id="iphone">
              <h2 className="text-3xl leading-tight sm:text-4xl">iPhone with version 1.0</h2>
              <div className="long-text mt-4">
                <p>
                  {siteConfig.iphoneOut
                    ? 'Version 1.0 was our first game under this name, a tile puzzle. Update the app in the App Store, and it becomes the boat game.'
                    : 'The App Store still has our first game under this name, a tile puzzle. The boat game replaces it with version 1.5.0, as an ordinary update of the same app.'}{' '}
                  Your coins, gems and purchases stay. The puzzles end with that update.
                </p>
                <h3>Until you update, in version 1.0</h3>
                <ul>
                  <li>
                    You have three lives for the whole game. A lost level costs one, and one comes
                    back every 20 minutes.
                  </li>
                  <li>The daily puzzle changes at midnight UTC. Missing a day costs nothing.</li>
                  <li>Your progress is saved on your device, and you can play offline.</li>
                  <li>
                    Restore purchases, Share stats and Delete account are in Settings, where your
                    version has them.
                  </li>
                </ul>
              </div>
            </section>
          </div>
        </Container>
      </div>
    </>
  )
}
