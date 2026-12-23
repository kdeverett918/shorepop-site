import type { Metadata } from 'next'
import { PageHead } from '@/components/layout/page-head'

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: true },
}

export default function NotFound() {
  return (
    <PageHead title="Nothing in this loop">
      <p className="mt-4 text-xl">There is no page at this address.</p>
      <a href="/" className="gold-button mt-8">
        Back to the start
      </a>
    </PageHead>
  )
}
