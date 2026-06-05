import { cn } from '@/lib/utils'

export function Button({
  children,
  className,
  variant = 'primary',
  size = 'md',
  onClick,
  disabled,
  type = 'button',
}: {
  children: React.ReactNode
  className?: string
  variant?: 'primary' | 'secondary' | 'dark' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  onClick?: (e: React.MouseEvent) => void
  disabled?: boolean
  type?: 'button' | 'submit'
}) {
  const base = 'inline-flex items-center justify-center font-medium rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2'
  const variants = {
    primary: 'bg-gradient-to-r from-gold-500 to-gold-600 text-white hover:from-gold-600 hover:to-gold-700 shadow-lg shadow-gold-500/20 hover:shadow-gold-500/30 focus:ring-gold-500',
    secondary: 'border-2 border-gold-500 text-gold-600 hover:bg-gold-50 focus:ring-gold-500',
    dark: 'bg-art-accent text-white hover:bg-art-dark focus:ring-art-accent',
    ghost: 'text-gray-600 hover:bg-gray-100 focus:ring-gray-500',
    danger: 'bg-red-500 text-white hover:bg-red-600 focus:ring-red-500',
  }
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-5 py-2.5',
    lg: 'px-8 py-3.5 text-lg',
  }
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(base, variants[variant], sizes[size], className)}
    >
      {children}
    </button>
  )
}
