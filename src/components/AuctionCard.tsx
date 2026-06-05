import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Gavel, Users, Clock, TrendingUp, AlertCircle } from 'lucide-react'
import type { Auction } from '@/types'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { formatPriceShort, cn } from '@/lib/utils'
import { showToast } from '@/components/ui/Toast'
import { useAppStore } from '@/store/useAppStore'
import { parseISO, differenceInSeconds } from 'date-fns'

function countDownWithNow(endTimeStr: string, now: number): string {
  try {
    const diff = differenceInSeconds(parseISO(endTimeStr), new Date(now))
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

export function AuctionCard({ auction }: { auction: Auction }) {
  const navigate = useNavigate()
  const { placeBid, currentUser, now } = useAppStore()
  const [bidAmount, setBidAmount] = useState(auction.currentPrice + auction.incrementRule)
  const timeLeft = useMemo(() => countDownWithNow(auction.endTime, now), [auction.endTime, now])

  const handleBid = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!currentUser) { showToast('请先登录', 'warning'); return }
    if (bidAmount <= auction.currentPrice) { showToast('出价必须高于当前价格', 'error'); return }
    const ok = placeBid(auction.id, bidAmount)
    if (ok) {
      showToast(`出价成功！¥${bidAmount.toLocaleString()}`, 'success')
      setBidAmount(bidAmount + auction.incrementRule)
      const minsLeft = (new Date(auction.endTime).getTime() - now) / 60000
      const isExtending = minsLeft <= 5 && minsLeft > 0
      if (isExtending) {
        showToast('拍卖结束前5分钟内出价，自动延时5分钟', 'info')
      }
    }
  }

  const statusColors = {
    '即将开始': 'info',
    '进行中': 'gold',
    '已结束': 'warning',
    '已成交': 'success',
  } as const

  const isUrgent = () => {
    const diff = new Date(auction.endTime).getTime() - now
    return diff > 0 && diff < 300000
  }

  return (
    <Card onClick={() => navigate(`/auctions/${auction.id}`)} className="group overflow-hidden">
      <div className="relative aspect-video overflow-hidden bg-gray-100">
        <img
          src={auction.artwork.images[0]}
          alt={auction.artwork.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3">
          <Badge variant={statusColors[auction.status] as any}>
            <Gavel size={10} className="mr-1" />
            {auction.status}
          </Badge>
        </div>
        {auction.status === '进行中' && (
          <div className={cn(
            'absolute top-3 right-3 px-3 py-1.5 rounded-lg text-white font-bold text-sm flex items-center gap-1.5',
            isUrgent() ? 'bg-red-500 animate-pulse' : 'bg-black/60'
          )}>
            <Clock size={12} />
            {isUrgent() && <AlertCircle size={12} />}
            {timeLeft}
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-gold-600 font-medium">{auction.artwork.category} · {auction.artwork.era}</span>
          <span className="text-xs text-gray-400 flex items-center gap-1">
            <Users size={12} /> {auction.bidCount} 次出价
          </span>
        </div>
        <h3 className="font-bold text-art-accent text-lg mb-1">{auction.artwork.title}</h3>
        <p className="text-sm text-gray-500 mb-3">{auction.artwork.author}</p>

        <div className="grid grid-cols-2 gap-3 mb-4 p-3 bg-gray-50 rounded-xl">
          <div>
            <p className="text-xs text-gray-400">起拍价</p>
            <p className="text-gray-600 font-semibold">{formatPriceShort(auction.startingPrice)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 flex items-center gap-1">
              <TrendingUp size={10} className="text-gold-500" />
              当前最高价
            </p>
            <p className="text-gold-600 font-bold text-xl">{formatPriceShort(auction.currentPrice)}</p>
          </div>
        </div>

        {auction.status === '进行中' && (
          <div className="flex gap-2">
            <input
              type="number"
              value={bidAmount}
              onChange={e => setBidAmount(Number(e.target.value))}
              onClick={e => e.stopPropagation()}
              className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20 outline-none"
              placeholder="输入出价金额"
            />
            <Button size="sm" onClick={handleBid}>
              <Gavel size={14} className="mr-1" /> 出价
            </Button>
          </div>
        )}
        {auction.status === '即将开始' && (
          <Button variant="secondary" className="w-full">
            <Clock size={14} className="mr-1" /> 即将开始，提醒我
          </Button>
        )}
        {auction.status === '已成交' && (
          <div className="text-center py-2 text-sm text-green-600 bg-green-50 rounded-lg">
            成交：{auction.winnerName} · {formatPriceShort(auction.currentPrice)}
          </div>
        )}
      </div>
    </Card>
  )
}
