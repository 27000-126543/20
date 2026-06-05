import { cn } from '@/lib/utils'

export function Progress({
  value,
  className,
  color = 'gold',
}: {
  value: number
  className?: string
  color?: 'gold' | 'green' | 'blue' | 'red'
}) {
  const colors = {
    gold: 'bg-gradient-to-r from-gold-400 to-gold-500',
    green: 'bg-gradient-to-r from-green-400 to-green-500',
    blue: 'bg-gradient-to-r from-blue-400 to-blue-500',
    red: 'bg-gradient-to-r from-red-400 to-red-500',
  }
  return (
    <div className={cn('w-full h-2 bg-gray-100 rounded-full overflow-hidden', className)}>
      <div
        className={cn('h-full rounded-full transition-all duration-500', colors[color])}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  )
}
