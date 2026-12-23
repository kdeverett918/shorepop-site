import type { Metadata } from 'next'
import { siteConfig } from './site'

/** One page's title, description, address and preview card. Without a title it is the home page. */
export function pageMetadata({
  path,
  title,
  description = siteConfig.description,
}: {
  path: string
  title?: string
  description?: string
}): Metadata {
  const cardTitle = title ? `${title} | ${siteConfig.gameName}` : siteConfig.title
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: path,
      siteName: siteConfig.gameName,
      title: cardTitle,
      description,
      images: [{ url: siteConfig.ogImage, width: 1200, height: 630, alt: siteConfig.ogImageAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: cardTitle,
      description,
      images: [{ url: siteConfig.ogImage, alt: siteConfig.ogImageAlt }],
    },
  }
}
