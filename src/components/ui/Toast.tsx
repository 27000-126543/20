import { useEffect, useState } from 'react'
import { CheckCircle2, XCircle, Info, AlertTriangle, X } from 'lucide-react'
import { cn } from '@/lib/utils'

export type ToastType = 'success' | 'error' | 'info' | 'warning'

interface ToastItem {
  id: string
  type: ToastType
  message: string
}

let listeners: ((toasts: ToastItem[]) => void)[] = []
let toasts: ToastItem[] = []

function notify() {
  listeners.forEach(l => l(toasts))
}

export function showToast(message: string, type: ToastType = 'success') {
  const id = Math.random().toString(36).slice(2)
  toasts = [...toasts, { id, type, message }]
  notify()
  setTimeout(() => {
    toasts = toasts.filter(t => t.id !== id)
    notify()
  }, 3500)
}

export function ToastContainer() {
  const [list, setList] = useState<ToastItem[]>([])

  useEffect(() => {
    const listener = (t: ToastItem[]) => setList([...t])
    listeners.push(listener)
    return () => { listeners = listeners.filter(l => l !== listener) }
  }, [])

  const icons = {
    success: <CheckCircle2 className="text-green-500" size={20} />,
    error: <XCircle className="text-red-500" size={20} />,
    info: <Info className="text-blue-500" size={20} />,
    warning: <AlertTriangle className="text-amber-500" size={20} />,
  }
  const colors = {
    success: 'border-green-200 bg-green-50',
    error: 'border-red-200 bg-red-50',
    info: 'border-blue-200 bg-blue-50',
    warning: 'border-amber-200 bg-amber-50',
  }

  return (
    <div className="fixed top-5 right-5 z-[100] flex flex-col gap-2">
      {list.map(t => (
        <div
          key={t.id}
          className={cn(
            'flex items-center gap-3 px-4 py-3 rounded-lg border shadow-lg min-w-[280px] animate-in slide-in-from-right duration-300',
            colors[t.type]
          )}
        >
          {icons[t.type]}
          <span className="flex-1 text-sm text-gray-800">{t.message}</span>
          <button
            onClick={() => { toasts = toasts.filter(x => x.id !== t.id); notify() }}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  )
}
