import { cn } from '@/lib/utils'

export function Badge({
  children,
  className,
  variant = 'default'
}: {
  children: React.ReactNode
  className?: string
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'gold' | 'info'
}) {
  const variants = {
    default: 'bg-gray-100 text-gray-700',
    success: 'bg-green-50 text-green-700 border border-green-200',
    warning: 'bg-amber-50 text-amber-700 border border-amber-200',
    danger: 'bg-red-50 text-red-700 border border-red-200',
    gold: 'bg-gold-50 text-gold-700 border border-gold-200',
    info: 'bg-blue-50 text-blue-700 border border-blue-200'
  }
  return (
    <span className={cn('badge', variants[variant], className)}>
      {children}
    </span>
  )
}
