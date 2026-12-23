const appId = 'com.shorepop.game'

export const siteConfig = {
  name: 'Shorepop',
  /** The name on Google Play, and the name used on this site. */
  gameName: 'Shorepop: Tide Lasso',
  /** The name in the App Store, from version 1.5.0 on. */
  appStoreName: 'Shorepop: Tide Lasso Arcade',
  title: 'Shorepop: Tide Lasso | One-thumb boat arcade game',
  description:
    'Steer with one thumb, circle the treasure and cross your own wake to pull it aboard. Shorepop: Tide Lasso is a free boat arcade game, out now on Google Play. Includes ads and in-app purchases.',
  url: 'https://shorepop.com',
  email: 'hello@shorepop.com',
  appId,
  playUrl: `https://play.google.com/store/apps/details?id=${appId}`,
  /** Turn on when 1.5.0 is live in the App Store. Home, Support, Press and the structured data follow. */
  iphoneOut: false as boolean,
  appStoreUrl: 'https://apps.apple.com/app/id6821483469',
  ogImage: '/og-tide-lasso.jpg',
  ogImageAlt:
    'A captain circles treasure chests with a golden rope behind a speedboat while a shark closes in, beside the Shorepop Tide Lasso logo.',
  owner: 'Dizzywalk Records LLC',
  policyDate: '2026-12-23',
} as const

const mailto = (subject: string) =>
  `mailto:${siteConfig.email}?subject=${encodeURIComponent(subject)}`

export const mailtoSupport = mailto('Shorepop support')

export const mailtoPress = mailto('Shorepop press')

export const mailtoDeletion = mailto('Shorepop data deletion')
