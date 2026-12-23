import { siteConfig } from '@/config/site'
import { cn } from '@/lib/utils'

/** The game's own gold button. It always leads to Google Play. */
export function PlayButton({
  className,
  size = 'large',
  children,
}: {
  className?: string
  size?: 'small' | 'large'
  children: React.ReactNode
}) {
  return (
    <a
      href={siteConfig.playUrl}
      className={cn('gold-button', size === 'small' && 'gold-button-small', className)}
    >
      {children}
    </a>
  )
}
