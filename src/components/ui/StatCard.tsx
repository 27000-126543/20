import { cn } from '@/lib/utils'

export function StatCard({
  label,
  value,
  change,
  icon,
  className,
}: {
  label: string
  value: string
  change?: number
  icon: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('card p-5', className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-1">{label}</p>
          <p className="text-2xl font-bold text-art-accent">{value}</p>
          {change !== undefined && (
            <p className={cn(
              'text-sm mt-2 flex items-center gap-1',
              change >= 0 ? 'text-green-600' : 'text-red-600'
            )}>
              <span>{change >= 0 ? '↑' : '↓'}</span>
              <span>{Math.abs(change)}%</span>
              <span className="text-gray-400 ml-1">较上月</span>
            </p>
          )}
        </div>
        <div className="p-3 rounded-xl bg-gold-50 text-gold-600">
          {icon}
        </div>
      </div>
    </div>
  )
}
