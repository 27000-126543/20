import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Shield, User, Package, TrendingUp, FileCheck, Sparkles,
  Share2, Heart, MessageCircle, Crown, MapPin, Eye
} from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { Progress } from '@/components/ui/Progress'
import { Modal } from '@/components/ui/Modal'
import { formatPriceShort, formatDate, cn, memberColor } from '@/lib/utils'
import { showToast } from '@/components/ui/Toast'
import { ArtworkCard } from '@/components/ArtworkCard'

export default function ArtworkDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { artworks, currentUser } = useAppStore()
  const artwork = artworks.find(a => a.id === id) || artworks[0]
  const [imgIndex, setImgIndex] = useState(0)
  const [showBuyers, setShowBuyers] = useState(false)

  const related = artworks.filter(a => a.category === artwork.category && a.id !== artwork.id).slice(0, 4)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button onClick={() => navigate(-1)} className="text-gray-500 hover:text-art-accent mb-6">← 返回</button>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card className="overflow-hidden">
            <div className="aspect-square bg-gray-100 relative">
              <img src={artwork.images[imgIndex]} alt={artwork.title} className="w-full h-full object-cover" />
              <div className="absolute top-4 left-4 flex gap-2">
                <Badge variant={artwork.authenticityScore >= 90 ? 'success' : 'warning'}>
                  <Shield size={10} className="mr-1" />
                  AI {artwork.authenticityScore}分 · {artwork.authenticityResult}
                </Badge>
                {artwork.isAuctioning && <Badge variant="gold">拍卖中</Badge>}
              </div>
              <div className="absolute bottom-4 right-4 flex gap-2">
                <button
                  onClick={() => showToast('已添加到关注', 'success')}
                  className="w-10 h-10 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow-lg hover:bg-white"
                >
                  <Heart size={18} />
                </button>
                <button
                  onClick={() => showToast('分享链接已复制', 'success')}
                  className="w-10 h-10 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow-lg hover:bg-white"
                >
                  <Share2 size={18} />
                </button>
              </div>
            </div>
            <div className="p-4 flex gap-3 overflow-x-auto">
              {artwork.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setImgIndex(i)}
                  className={cn(
                    'w-20 h-20 rounded-lg overflow-hidden shrink-0 border-2 transition-all',
                    i === imgIndex ? 'border-gold-500' : 'border-transparent opacity-60'
                  )}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-bold text-art-accent mb-4 flex items-center gap-2">
              <Sparkles className="text-gold-500" /> AI智能鉴定与估值报告
            </h2>
            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <div className="p-4 bg-gold-50 rounded-xl text-center">
                <p className="text-xs text-gold-600 mb-1">估值区间</p>
                <p className="text-xl font-bold text-gold-700">
                  {formatPriceShort(artwork.estimatedValueMin)} - {formatPriceShort(artwork.estimatedValueMax)}
                </p>
              </div>
              <div className="p-4 bg-green-50 rounded-xl text-center">
                <p className="text-xs text-green-600 mb-1">真伪鉴定</p>
                <p className="text-xl font-bold text-green-700">{artwork.authenticityResult}</p>
              </div>
              <div className="p-4 bg-blue-50 rounded-xl text-center">
                <p className="text-xs text-blue-600 mb-1">图片匹配度</p>
                <p className="text-xl font-bold text-blue-700">{artwork.authenticityScore}%</p>
              </div>
            </div>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-500">风格特征匹配</span>
                  <span className="font-medium">{artwork.authenticityScore - 2}%</span>
                </div>
                <Progress value={artwork.authenticityScore - 2} />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-500">材料年代检测</span>
                  <span className="font-medium">{artwork.authenticityScore + 1}%</span>
                </div>
                <Progress value={Math.min(99, artwork.authenticityScore + 1)} color="green" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-500">历史数据比对</span>
                  <span className="font-medium">{artwork.authenticityScore - 5}%</span>
                </div>
                <Progress value={artwork.authenticityScore - 5} color="blue" />
              </div>
            </div>
            <div className="mt-6 p-4 bg-amber-50 rounded-xl text-sm text-amber-700">
              <p className="font-medium flex items-center gap-1.5 mb-1">
                <FileCheck size={16} /> 专家鉴定服务
              </p>
              <p>
                如需权威鉴定证书，可申请平台专家团队人工鉴定，出具专业鉴定报告。
                {currentUser?.memberLevel === '钻石'
                  ? '您当前可享受无限次免费专家鉴定。'
                  : '金卡及以上会员可享受免费鉴定服务。'}
              </p>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-bold text-art-accent mb-4">作品详情</h2>
            <div className="grid md:grid-cols-2 gap-2 mb-4">
              {[
                ['作品名称', artwork.title],
                ['作者', artwork.author],
                ['创作年代', artwork.era],
                ['艺术品类', artwork.category],
                ['作品材质', artwork.material],
                ['作品尺寸', artwork.dimensions],
                ['品相等级', artwork.condition],
                ['作品来源', artwork.provenance],
              ].map(([k, v]) => (
                <div key={k} className="flex py-3 border-b border-gray-50">
                  <span className="text-gray-500 w-28 shrink-0">{k}</span>
                  <span className="text-gray-800 font-medium">{v}</span>
                </div>
              ))}
            </div>
            <h3 className="font-bold text-art-accent mb-2">作品描述</h3>
            <p className="text-gray-600 leading-relaxed">{artwork.description}</p>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <h1 className="text-2xl font-bold text-art-accent mb-1">{artwork.title}</h1>
            <p className="text-gray-500 flex items-center gap-1 mb-4">
              <User size={14} /> {artwork.author} · {artwork.era}
            </p>
            <div className="p-4 bg-gradient-to-br from-gold-50 to-amber-50 rounded-xl mb-4">
              <p className="text-sm text-gold-600 mb-1 flex items-center gap-1">
                <TrendingUp size={14} /> AI估值区间
              </p>
              <p className="text-3xl font-bold text-gold-700">
                {formatPriceShort(artwork.estimatedValueMin)}
                <span className="mx-2">-</span>
                {formatPriceShort(artwork.estimatedValueMax)}
              </p>
            </div>
            <div className="flex gap-3">
              {artwork.isAuctioning ? (
                <Button className="flex-1" onClick={() => navigate(`/auctions`)}>
                  <Package size={16} className="mr-2" /> 前往竞拍
                </Button>
              ) : (
                <Button className="flex-1" onClick={() => showToast('已向卖家发起议价请求', 'success')}>
                  <MessageCircle size={16} className="mr-2" /> 联系议价
                </Button>
              )}
              <Button variant="secondary" onClick={() => setShowBuyers(true)}>
                <Crown size={16} className="mr-2" /> 智能推荐买家
              </Button>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="font-bold text-art-accent mb-4">藏家信息</h3>
            <div className="flex items-center gap-3 mb-4">
              <img src={`https://i.pravatar.cc/100?img=12`} alt="" className="w-14 h-14 rounded-full" />
              <div>
                <p className="font-semibold text-gray-800">{artwork.ownerName}</p>
                <Badge variant="gold" className="mt-0.5">
                  <Crown size={10} className="mr-1" /> 金卡会员
                </Badge>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 bg-gray-50 rounded-lg text-center">
              <p className="text-gray-500 text-xs">藏品数</p>
                <p className="font-bold text-art-accent">42</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg text-center">
                <p className="text-gray-500 text-xs">成交额</p>
                <p className="font-bold text-art-accent">¥865万</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="font-bold text-art-accent mb-4">浏览数据</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500 flex items-center gap-2"><Eye size={14} /> 浏览次数</span>
              <span className="font-semibold">{Math.floor(Math.random() * 5000 + 1000)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500 flex items-center gap-2"><Heart size={14} /> 关注人数</span>
                <span className="font-semibold">{Math.floor(Math.random() * 500 + 50)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500 flex items-center gap-2"><MapPin size={14} /> 上架时间</span>
                <span className="font-semibold">{formatDate(artwork.createdAt)}</span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-art-accent mb-6">同类推荐</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map(a => <ArtworkCard key={a.id} artwork={a} />)}
          </div>
        </div>
      )}

      <Modal open={showBuyers} onClose={() => setShowBuyers(false)} title="智能推荐潜在买家" size="lg">
        <p className="text-gray-500 text-sm mb-4">系统根据买家历史收藏偏好、购买能力和兴趣品类为您智能匹配以下潜在买家</p>
        <div className="space-y-3">
          {artwork.recommendedBuyers.map((buyer, i) => (
            <div key={i} className="p-4 border border-gray-100 rounded-xl hover:border-gold-200 hover:bg-gold-50/30 transition-all">
              <div className="flex items-center gap-4">
                <img src={buyer.avatar} alt="" className="w-12 h-12 rounded-full" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-gray-800">{buyer.name}</p>
                    <Badge variant="gold">匹配度 {buyer.matchScore}%</Badge>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    感兴趣品类：{buyer.interestCategories.join('、')}
                  </p>
                  <div className="flex gap-4 mt-1 text-xs text-gray-500">
                    <span>预算：{buyer.budget}</span>
                    <span>历史成交：{buyer.pastPurchases}件</span>
                  </div>
                </div>
                <Button size="sm" onClick={() => { showToast('已向买家发送推送通知', 'success'); setShowBuyers(false) }}>
                  <MessageCircle size={14} className="mr-1" /> 联系买家
                </Button>
              </div>
              <div className="mt-3">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-500">综合匹配度</span>
                  <span className="font-medium">{buyer.matchScore}%</span>
                </div>
                <Progress value={buyer.matchScore} />
              </div>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  )
}
