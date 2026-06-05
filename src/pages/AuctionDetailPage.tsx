import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Gavel, Clock, Shield, Users, FileCheck, TrendingUp, AlertTriangle,
  User, MapPin, Package
} from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Progress } from '@/components/ui/Progress'
import { Modal } from '@/components/ui/Modal'
import { Card } from '@/components/ui/Card'
import { countDown, formatPrice, formatDateTime, isCountdownEnd, cn, formatPriceShort } from '@/lib/utils'
import { showToast } from '@/components/ui/Toast'
import type { Contract } from '@/types'
import { generateId } from '@/lib/utils'

export default function AuctionDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { auctions, artworks, placeBid, currentUser, contracts, addArtwork } = useAppStore()
  const auction = auctions.find(a => a.id === id) || auctions[0]
  const artwork = artworks.find(a => a.id === auction.artworkId) || auction.artwork
  const [bidAmount, setBidAmount] = useState(auction.currentPrice + auction.incrementRule)
  const [imgIndex, setImgIndex] = useState(0)
  const [timeLeft, setTimeLeft] = useState('')
  const [showContract, setShowContract] = useState(false)
  const [contract, setContract] = useState<Contract | null>(null)

  useEffect(() => {
    const update = () => setTimeLeft(countDown(auction.endTime))
    update()
    const timer = setInterval(update, 1000)
    return () => clearInterval(timer)
  }, [auction.endTime])

  useEffect(() => {
    setBidAmount(auction.currentPrice + auction.incrementRule)
  }, [auction.currentPrice, auction.incrementRule])

  const handleBid = () => {
    if (!currentUser) { showToast('请先登录', 'warning'); return }
    if (bidAmount <= auction.currentPrice) { showToast('出价必须高于当前价格', 'error'); return }
    const ok = placeBid(auction.id, bidAmount)
    if (ok) {
      showToast(`出价成功！¥${bidAmount.toLocaleString()}`, 'success')
      setBidAmount(bidAmount + auction.incrementRule)
      const diff = new Date(auction.endTime).getTime() - Date.now()
      if (diff <= 300000 && diff > 0) {
        showToast('拍卖结束前5分钟出价，系统自动延时5分钟', 'info')
      }
    }
  }

  const handleBuyNow = () => {
    if (!currentUser) { showToast('请先登录', 'warning'); return }
    const finalPrice = Math.floor(auction.currentPrice * 1.2)
    const newContract: Contract = {
      id: generateId(),
      auctionId: auction.id,
      artworkTitle: artwork.title,
      sellerName: artwork.ownerName,
      buyerName: currentUser.username,
      finalPrice,
      signTime: new Date().toISOString(),
      status: '待签署'
    }
    setContract(newContract)
    setShowContract(true)
    showToast('已生成电子合同', 'success')
  }

  const isUrgent = !isCountdownEnd(auction.endTime) && new Date(auction.endTime).getTime() - Date.now() < 300000

  const statusColors = {
    '即将开始': 'info',
    '进行中': 'gold',
    '已结束': 'warning',
    '已成交': 'success',
  } as const

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button onClick={() => navigate(-1)} className="text-gray-500 hover:text-art-accent mb-6 flex items-center gap-1">
        ← 返回拍卖列表
      </button>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left: Images */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card overflow-hidden">
            <div className="aspect-square bg-gray-100 relative">
              <img src={artwork.images[imgIndex]} alt={artwork.title} className="w-full h-full object-cover" />
              <div className="absolute top-4 left-4 flex gap-2">
                <Badge variant={statusColors[auction.status] as any}>
                  <Gavel size={10} className="mr-1" /> {auction.status}
                </Badge>
                <Badge variant={artwork.authenticityResult === '真品' ? 'success' : 'warning'}>
                  <Shield size={10} className="mr-1" />
                  AI鉴定 {artwork.authenticityScore}分 · {artwork.authenticityResult}
                </Badge>
              </div>
              {auction.status === '进行中' && (
                <div className={cn(
                  'absolute top-4 right-4 px-4 py-2 rounded-xl font-bold text-white flex items-center gap-2',
                  isUrgent ? 'bg-red-500 animate-pulse' : 'bg-black/70'
                )}>
                  <Clock size={16} />
                  {isUrgent && <AlertTriangle size={14} />}
                  {timeLeft}
                </div>
              )}
            </div>
            <div className="p-4 flex gap-3 overflow-x-auto">
              {artwork.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setImgIndex(i)}
                  className={cn(
                    'w-20 h-20 rounded-lg overflow-hidden shrink-0 border-2 transition-all',
                    i === imgIndex ? 'border-gold-500' : 'border-transparent opacity-60 hover:opacity-100'
                  )}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <Card className="p-6">
            <h2 className="text-xl font-bold text-art-accent mb-4">拍品详情</h2>
            <div className="grid md:grid-cols-2 gap-4 mb-6">
              {[
                ['作者', artwork.author],
                ['年代', artwork.era],
                ['品类', artwork.category],
                ['材质', artwork.material],
                ['尺寸', artwork.dimensions],
                ['品相', artwork.condition],
                ['来源', artwork.provenance],
                ['卖家', artwork.ownerName],
              ].map(([k, v]) => (
                <div key={k} className="flex py-2 border-b border-gray-50">
                  <span className="text-gray-500 w-24">{k}</span>
                  <span className="text-gray-800 font-medium">{v}</span>
                </div>
              ))}
            </div>
            <h3 className="font-bold text-art-accent mb-2">作品描述</h3>
            <p className="text-gray-600 leading-relaxed">{artwork.description}</p>
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-bold text-art-accent mb-4 flex items-center gap-2">
              <TrendingUp className="text-gold-500" /> AI估值与鉴定报告
            </h2>
            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <div className="p-4 bg-gold-50 rounded-xl text-center">
                <p className="text-sm text-gold-600 mb-1">估值区间</p>
                <p className="text-2xl font-bold text-gold-700">
                  {formatPriceShort(artwork.estimatedValueMin)}
                  <span className="mx-1">-</span>
                  {formatPriceShort(artwork.estimatedValueMax)}
                </p>
              </div>
              <div className="p-4 bg-green-50 rounded-xl text-center">
                <p className="text-sm text-green-600 mb-1">真伪鉴定</p>
                <p className="text-2xl font-bold text-green-700">{artwork.authenticityResult}</p>
              </div>
              <div className="p-4 bg-blue-50 rounded-xl text-center">
                <p className="text-sm text-blue-600 mb-1">相似度匹配</p>
                <p className="text-2xl font-bold text-blue-700">{artwork.authenticityScore}%</p>
              </div>
            </div>
            <div className="mb-2 flex justify-between text-sm">
              <span className="text-gray-500">鉴定置信度</span>
              <span className="font-medium text-art-accent">{artwork.authenticityScore}%</span>
            </div>
            <Progress value={artwork.authenticityScore} />
            <p className="text-sm text-gray-500 mt-4">
              * AI鉴定基于图像比对、风格分析、材料检测等多维度数据，仅供参考。专业鉴定请联系平台专家团队。
            </p>
          </Card>
        </div>

        {/* Right: Bid Panel */}
        <div className="space-y-6">
          <Card className="p-6 sticky top-20">
            <h1 className="text-2xl font-bold text-art-accent mb-1">{artwork.title}</h1>
            <p className="text-gray-500 flex items-center gap-1 mb-4">
              <User size={14} /> {artwork.author} · {artwork.era}
            </p>

            <div className="space-y-4 mb-6">
              <div className="p-4 bg-gradient-to-br from-gold-50 to-amber-50 rounded-xl">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gold-600 flex items-center gap-1">
                    <TrendingUp size={14} /> 当前最高价
                  </span>
                  <span className="text-xs text-gray-400 flex items-center gap-1">
                    <Users size={12} /> {auction.bidCount} 次出价
                  </span>
                </div>
                <p className="text-3xl font-bold text-gold-600">{formatPrice(auction.currentPrice)}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-gray-500">起拍价</span>
                  <p className="font-semibold text-gray-800">{formatPrice(auction.startingPrice)}</p>
                </div>
                <div>
                  <span className="text-gray-500">保留价</span>
                  <p className="font-semibold text-gray-800">{formatPrice(auction.reservePrice)}</p>
                </div>
                <div>
                  <span className="text-gray-500">加价幅度</span>
                  <p className="font-semibold text-gray-800">¥{auction.incrementRule.toLocaleString()}</p>
                </div>
                <div>
                  <span className="text-gray-500">开始时间</span>
                  <p className="font-semibold text-gray-800 text-xs">{formatDateTime(auction.startTime)}</p>
                </div>
              </div>
            </div>

            {auction.status === '进行中' && (
              <div className="space-y-3 mb-4">
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={bidAmount}
                    onChange={e => setBidAmount(Number(e.target.value))}
                    className="flex-1 px-4 py-3 rounded-lg border border-gray-200 font-semibold focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20 outline-none"
                  />
                  <div className="flex gap-1">
                    <button
                      onClick={() => setBidAmount(n => n + auction.incrementRule)}
                      className="px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50"
                    >+</button>
                    <button
                      onClick={() => setBidAmount(n => Math.max(auction.currentPrice + auction.incrementRule, n - auction.incrementRule))}
                      className="px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50"
                    >-</button>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  {[1, 3, 5].map(times => (
                    <button
                      key={times}
                      onClick={() => setBidAmount(auction.currentPrice + auction.incrementRule * times)}
                      className="py-2 rounded-lg border border-gray-200 hover:border-gold-400 hover:bg-gold-50 text-gray-600 hover:text-gold-600"
                    >
                      +{times}手
                    </button>
                  ))}
                </div>
                <Button className="w-full" size="lg" onClick={handleBid}>
                  <Gavel size={18} className="mr-2" /> 立即出价
                </Button>
                <Button variant="secondary" className="w-full" onClick={handleBuyNow}>
                  <FileCheck size={18} className="mr-2" /> 一口价成交 ({formatPriceShort(Math.floor(auction.currentPrice * 1.2))})
                </Button>
              </div>
            )}
            {auction.status === '即将开始' && (
              <Button variant="secondary" className="w-full" size="lg">
                <Clock size={18} className="mr-2" /> 开拍提醒
              </Button>
            )}
            {auction.status === '已成交' && (
              <div className="p-4 bg-green-50 rounded-xl text-center">
                <p className="text-green-700 font-bold mb-1">🎉 拍卖已成交</p>
                <p className="text-sm text-gray-600">
                  恭喜 <span className="font-semibold">{auction.winnerName}</span> 以
                  <span className="font-bold text-gold-600 mx-1">{formatPrice(auction.currentPrice)}</span>
                  竞得
                </p>
              </div>
            )}
          </Card>

          <Card className="p-6">
            <h3 className="font-bold text-art-accent mb-4 flex items-center gap-2">
              <Users size={18} /> 出价记录
            </h3>
            {auction.bidders.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">暂无出价记录</p>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {auction.bidders.slice(0, 10).map((b, i) => (
                  <div key={i} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                    <img src={b.avatar} alt="" className="w-8 h-8 rounded-full" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{b.name}</p>
                      <p className="text-xs text-gray-400">{formatDateTime(b.time)}</p>
                    </div>
                    <p className={cn(
                      'font-bold',
                      i === 0 ? 'text-gold-600' : 'text-gray-600'
                    )}>
                      {formatPriceShort(b.amount || auction.currentPrice)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      <Modal open={showContract} onClose={() => setShowContract(false)} title="电子成交合同" size="lg">
        {contract && (
          <div className="space-y-4">
            <div className="p-6 border-2 border-dashed border-gold-300 rounded-xl bg-gold-50/30">
              <div className="text-center mb-6">
                <FileCheck className="w-12 h-12 text-gold-500 mx-auto mb-2" />
                <h3 className="text-xl font-bold text-art-accent">艺术品拍卖成交确认合同</h3>
                <p className="text-sm text-gray-500 mt-1">合同编号：{contract.id.toUpperCase()}</p>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between py-2 border-b border-gold-100">
                  <span className="text-gray-500">拍品名称</span>
                  <span className="font-medium">{contract.artworkTitle}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gold-100">
                  <span className="text-gray-500">出让方（卖方）</span>
                  <span className="font-medium">{contract.sellerName}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gold-100">
                  <span className="text-gray-500">受让方（买方）</span>
                  <span className="font-medium">{contract.buyerName}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gold-100">
                  <span className="text-gray-500">成交金额</span>
                  <span className="font-bold text-gold-600 text-lg">{formatPrice(contract.finalPrice)}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-gray-500">签署时间</span>
                  <span className="font-medium">{formatDateTime(contract.signTime)}</span>
                </div>
              </div>
            </div>
            <div className="bg-blue-50 p-4 rounded-xl text-sm text-blue-700 flex gap-2">
              <Shield size={18} />
              本合同采用区块链存证技术，具备法律效力。请仔细核对后签署。
            </div>
            <div className="flex gap-3">
              <Button variant="ghost" className="flex-1" onClick={() => setShowContract(false)}>稍后签署</Button>
              <Button
                className="flex-1"
                onClick={() => {
                  showToast('合同签署成功！支付通知已发送', 'success')
                  setShowContract(false)
                  navigate('/orders')
                }}
              >
                确认签署并支付
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
