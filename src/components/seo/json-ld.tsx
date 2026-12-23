import { siteConfig } from '@/config/site'

export function GameJsonLd() {
  const data = {
    '@context': 'https://schema.org',
    '@type': ['VideoGame', 'MobileApplication'],
    name: siteConfig.gameName,
    url: siteConfig.url,
    description: siteConfig.description,
    genre: 'Arcade',
    playMode: 'SinglePlayer',
    gamePlatform: siteConfig.iphoneOut ? ['Android', 'iOS'] : 'Android',
    operatingSystem: siteConfig.iphoneOut ? 'Android, iOS' : 'Android',
    applicationCategory: 'GameApplication',
    installUrl: siteConfig.playUrl,
    sameAs: siteConfig.iphoneOut
      ? [siteConfig.playUrl, siteConfig.appStoreUrl]
      : siteConfig.playUrl,
    image: `${siteConfig.url}${siteConfig.ogImage}`,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', url: siteConfig.playUrl },
    publisher: { '@type': 'Organization', name: siteConfig.owner, email: siteConfig.email },
  }
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}
