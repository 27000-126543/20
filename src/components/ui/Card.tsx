import { cn } from '@/lib/utils'

export function Card({
  children,
  className,
  onClick,
}: {
  children: React.ReactNode
  className?: string
  onClick?: () => void
}) {
  return (
    <div
      onClick={onClick}
      className={cn('card', onClick && 'cursor-pointer', className)}
    >
      {children}
    </div>
  )
}
