import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, parseISO, differenceInSeconds } from 'date-fns'
import { zhCN } from 'date-fns/locale'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(value: number): string {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatPriceShort(value: number): string {
  if (value >= 100000000) return `¥${(value / 100000000).toFixed(1)}亿`
  if (value >= 10000) return `¥${(value / 10000).toFixed(1)}万`
  return `¥${value.toLocaleString()}`
}

export function formatDateTime(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'yyyy-MM-dd HH:mm', { locale: zhCN })
  } catch {
    return dateStr
  }
}

export function formatDate(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'yyyy年MM月dd日', { locale: zhCN })
  } catch {
    return dateStr
  }
}

export function countDown(endTimeStr: string): string {
  try {
    const diff = differenceInSeconds(parseISO(endTimeStr), new Date())
    if (diff <= 0) return '已结束'
    const days = Math.floor(diff / 86400)
    const hours = Math.floor((diff % 86400) / 3600)
    const minutes = Math.floor((diff % 3600) / 60)
    const seconds = diff % 60
    if (days > 0) return `${days}天 ${hours}时 ${minutes}分`
    if (hours > 0) return `${hours}时 ${minutes}分 ${seconds}秒`
    if (minutes > 0) return `${minutes}分 ${seconds}秒`
    return `${seconds}秒`
  } catch {
    return '--'
  }
}

export function isCountdownEnd(endTimeStr: string): boolean {
  try {
    return differenceInSeconds(parseISO(endTimeStr), new Date()) <= 0
  } catch {
    return true
  }
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 10) + Date.now().toString(36)
}

export function randomInRange(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

export function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

export function exportToCSV(data: Record<string, any>[], filename: string) {
  if (data.length === 0) return
  const headers = Object.keys(data[0])
  const csv = [
    headers.join(','),
    ...data.map(row => headers.map(h => {
      const val = row[h] ?? ''
      return typeof val === 'string' ? `"${val.replace(/"/g, '""')}"` : val
    }).join(','))
  ].join('\n')
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function memberColor(level: string): string {
  switch (level) {
    case '钻石': return 'text-cyan-400 bg-cyan-50 border-cyan-200'
    case '金卡': return 'text-gold-600 bg-gold-50 border-gold-200'
    case '银卡': return 'text-gray-500 bg-gray-100 border-gray-300'
    default: return 'text-gray-600 bg-gray-50 border-gray-200'
  }
}

export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(password + 'artvault-salt-2024')
  const hash = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('')
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return (await hashPassword(password)) === hash
}

export const MEMBER_LEVELS = [
  { level: '普通' as const, minAmount: 0, minCount: 0, freeAuth: 1 },
  { level: '银卡' as const, minAmount: 100000, minCount: 5, freeAuth: 3 },
  { level: '金卡' as const, minAmount: 1000000, minCount: 20, freeAuth: 10 },
  { level: '钻石' as const, minAmount: 10000000, minCount: 100, freeAuth: 999 },
]

export function calcMemberLevel(totalTradeAmount: number, collectionCount: number) {
  let idx = 0
  for (let i = MEMBER_LEVELS.length - 1; i >= 0; i--) {
    const l = MEMBER_LEVELS[i]
    if (totalTradeAmount >= l.minAmount || collectionCount >= l.minCount) {
      idx = i
      break
    }
  }
  const current = MEMBER_LEVELS[idx]
  const next = MEMBER_LEVELS[idx + 1] || null
  const progressAmount = next ? Math.min(100, (totalTradeAmount / next.minAmount) * 100) : 100
  const progressCount = next ? Math.min(100, (collectionCount / next.minCount) * 100) : 100
  return {
    level: current.level,
    nextLevel: next?.level ?? null,
    upgradeProgress: next ? Math.round((progressAmount + progressCount) / 2) : 100,
    freeAuthCount: current.freeAuth,
  }
}

export async function authenticateArtwork(imageDataUrl: string, metadata: {
  title: string; author: string; era: string; category: string;
}): Promise<{
  score: number;
  result: '真品' | '赝品' | '存疑';
  minValue: number;
  maxValue: number;
}> {
  await new Promise(r => setTimeout(r, 2500))
  let baseScore = 60
  const categoryBoost: Record<string, number> = {
    '中国书画': 15, '油画': 12, '瓷器': 18, '玉器': 10, '青铜器': 20,
    '雕塑': 8, '珠宝': 14, '古籍善本': 16, '家具': 9, '钱币邮票': 11
  }
  baseScore += categoryBoost[metadata.category] || 5
  const famousAuthors = ['齐白石', '张大千', '徐悲鸿', '吴冠中', '潘天寿', '傅抱石', '李可染', '黄宾虹', '毕加索', '梵高', '莫奈']
  if (famousAuthors.includes(metadata.author)) baseScore += 10
  const rareEras = ['唐代', '宋代', '元代', '明代']
  if (rareEras.includes(metadata.era)) baseScore += 8
  const hashInput = imageDataUrl.slice(0, 500) + metadata.title + metadata.author
  let seed = 0
  for (let i = 0; i < hashInput.length; i++) seed = (seed * 31 + hashInput.charCodeAt(i)) >>> 0
  const variance = (seed % 200) / 10 - 10
  const finalScore = Math.max(40, Math.min(99, Math.round(baseScore + variance)))
  const baseValue = 100000 + (seed % 900) * 10000
  const minValue = Math.round(baseValue * 0.7)
  const maxValue = Math.round(baseValue * 1.4)
  let result: '真品' | '赝品' | '存疑' = '存疑'
  if (finalScore >= 88) result = '真品'
  else if (finalScore < 65) result = '赝品'
  return { score: finalScore, result, minValue, maxValue }
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export function generateTrackingLocations(): { time: string; status: string; location: string; description: string }[] {
  const cities = [
    '上海市浦东新区转运中心', '南京市分拨中心', '徐州市转运站',
    '济南市分拣中心', '天津市中转站', '北京市朝阳区营业点'
  ]
  const now = Date.now()
  return [
    { time: new Date(now - 86400000 * 3).toISOString(), status: '已下单', location: '上海市黄浦区', description: '卖家已下单，等待取件' },
    { time: new Date(now - 86400000 * 2).toISOString(), status: '已取件', location: '上海市黄浦区艺术中心', description: '物流专员已上门取件，恒温包装完成' },
    { time: new Date(now - 86400000).toISOString(), status: '运输中', location: cities[Math.floor(Math.random() * 3)], description: '快件已到达转运中心，正在分拣' },
    { time: new Date(now - 3600000 * 6).toISOString(), status: '运输中', location: cities[2 + Math.floor(Math.random() * 2)], description: '快件已发出，下一站：北京' },
  ]
}
