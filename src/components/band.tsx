import { cn } from '@/lib/utils'
import { Container } from './layout/container'

/**
 * One wide picture of the game that melts into calm water, and the words on the calm side. On a phone the words come
 * first and the picture rises out of the same colour below them.
 */
export function Band({
  tone,
  side = 'right',
  wide,
  tall,
  alt,
  children,
}: {
  tone: 'lagoon' | 'storm' | 'harbor'
  side?: 'left' | 'right'
  wide: { src: string; width: number; height: number }
  tall: { src: string; width: number; height: number }
  alt: string
  children: React.ReactNode
}) {
  return (
    <section className={cn('band', `band-${tone}`, side === 'left' && 'band-left')}>
      <Container className="band-words">
        <div className="band-column">{children}</div>
      </Container>
      <picture>
        <source
          media="(min-width: 768px)"
          srcSet={wide.src}
          width={wide.width}
          height={wide.height}
        />
        <img
          src={tall.src}
          width={tall.width}
          height={tall.height}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="band-picture"
        />
      </picture>
    </section>
  )
}
