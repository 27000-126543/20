import { useNavigate } from 'react-router-dom'
import {
  Palette, Gavel, ShieldCheck, Truck, LineChart, Calendar,
  ArrowRight, Sparkles, Star, Zap, Users, TrendingUp
} from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { ArtworkCard } from '@/components/ArtworkCard'
import { AuctionCard } from '@/components/AuctionCard'
import { formatPriceShort } from '@/lib/utils'

export default function HomePage() {
  const navigate = useNavigate()
  const { artworks, auctions, exhibitions } = useAppStore()

  const features = [
    { icon: <Sparkles />, title: 'AI智能鉴定', desc: '基于图像比对和历史数据，毫秒级真伪鉴定与精准估值' },
    { icon: <Gavel />, title: '在线实时拍卖', desc: '全球藏家实时竞价，结束前自动延时，公开透明' },
    { icon: <ShieldCheck />, title: '电子合同保障', desc: '成交即生成电子合同，区块链存证，法律保障' },
    { icon: <Truck />, title: '专业艺术品物流', desc: '恒温恒湿运输，全程保价，实时位置追踪' },
    { icon: <LineChart />, title: '收藏价值管理', desc: '自动更新估值，市场数据分析，生成收藏报告' },
    { icon: <Calendar />, title: '展览活动', desc: '线上线下精品展览，扫码签到，会员专享' },
  ]

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-art-accent via-art-dark to-black text-white">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-10 w-72 h-72 bg-gold-500 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-20 w-96 h-96 bg-gold-400 rounded-full blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 relative">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <Badge variant="gold" className="mb-4">
                <Star size={12} className="mr-1" />
                国内领先 · 千万藏家信赖
              </Badge>
              <h1 className="text-4xl md:text-6xl font-bold font-serif mb-6 leading-tight">
                让每一件艺术品
                <br />
                <span className="gradient-text">都找到它的伯乐</span>
              </h1>
              <p className="text-gray-300 text-lg mb-8 leading-relaxed">
                ArtVault 是专业的艺术品拍卖与收藏管理平台，提供鉴定、估值、拍卖、物流、收藏管理一站式服务，助力藏家探索艺术之美。
              </p>
              <div className="flex flex-wrap gap-3">
                <Button size="lg" onClick={() => navigate('/auctions')}>
                  <Gavel size={18} className="mr-2" />
                  进入拍卖大厅
                </Button>
                <Button size="lg" variant="secondary" onClick={() => navigate('/upload')}>
                  <Sparkles size={18} className="mr-2" />
                  上传鉴宝
                </Button>
              </div>
              <div className="grid grid-cols-3 gap-6 mt-10 pt-8 border-t border-white/10">
                <div>
                  <p className="text-3xl font-bold text-gold-400">¥12.5亿</p>
                  <p className="text-sm text-gray-400 mt-1">累计成交额</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-gold-400">18,650</p>
                  <p className="text-sm text-gray-400 mt-1">认证藏家</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-gold-400">99.2%</p>
                  <p className="text-sm text-gray-400 mt-1">鉴定准确率</p>
                </div>
              </div>
            </div>
            <div className="relative hidden md:block">
              <div className="grid grid-cols-2 gap-4">
                {artworks.slice(0, 4).map((art, i) => (
                  <div key={art.id} className={i % 2 === 0 ? 'space-y-4' : 'space-y-4 pt-8'}>
                    <div className="rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                      <img src={art.images[0]} alt={art.title} className="w-full aspect-square object-cover" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-14">
          <p className="text-gold-600 font-medium mb-2">SERVICES</p>
          <h2 className="section-title">全方位艺术品服务</h2>
          <p className="section-subtitle">从鉴定到收藏管理，我们为您的每一件艺术品保驾护航</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <div key={i} className="card p-6 group hover:-translate-y-1 transition-transform">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 text-white flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                {f.icon}
              </div>
              <h3 className="text-lg font-bold text-art-accent mb-2">{f.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Hot Auctions */}
      <section className="bg-gradient-to-b from-white to-art-cream py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-gold-600 font-medium mb-2">HOT AUCTIONS</p>
              <h2 className="section-title">热门拍卖</h2>
              <p className="section-subtitle mb-0">实时竞拍，与全球藏家一较高下</p>
            </div>
            <Button variant="ghost" onClick={() => navigate('/auctions')} className="text-gold-600">
              查看全部 <ArrowRight size={16} className="ml-1" />
            </Button>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {auctions.slice(0, 4).map(auc => (
              <AuctionCard key={auc.id} auction={auc} />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Artworks */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-gold-600 font-medium mb-2">FEATURED</p>
            <h2 className="section-title">精选艺术品</h2>
            <p className="section-subtitle mb-0">AI 精选推荐，每一件都值得细细品味</p>
          </div>
          <Button variant="ghost" onClick={() => navigate('/artworks')} className="text-gold-600">
            浏览更多 <ArrowRight size={16} className="ml-1" />
          </Button>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {artworks.slice(0, 8).map(art => (
            <ArtworkCard key={art.id} artwork={art} />
          ))}
        </div>
      </section>

      {/* Membership */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="rounded-3xl bg-gradient-to-br from-art-accent via-art-dark to-black text-white p-10 md:p-16 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute -top-20 -right-20 w-80 h-80 bg-gold-400 rounded-full blur-3xl" />
          </div>
          <div className="relative grid md:grid-cols-2 gap-10 items-center">
            <div>
              <Badge variant="gold" className="mb-4">
                <Zap size={12} className="mr-1" /> 会员专享
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold font-serif mb-4">
                尊享会员礼遇
              </h2>
              <p className="text-gray-300 mb-6 leading-relaxed">
                普通、银卡、金卡、钻石四级会员体系，累计交易额与收藏数量自动升级，享受免费鉴定、优先竞拍、专属客服等专属权益。
              </p>
              <div className="flex items-center gap-4">
                <Button size="lg" onClick={() => navigate('/membership')}>
                  查看会员权益
                </Button>
                <div className="flex items-center gap-2 text-gray-400 text-sm">
                  <Users size={16} /> 已有 18,650+ 位会员
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { level: '普通', color: 'border-gray-500', perks: ['基础鉴定', '拍卖参与'] },
                { level: '银卡', color: 'border-gray-300', perks: ['3次/月免费鉴定', '优先客服'] },
                { level: '金卡', color: 'border-gold-500', perks: ['10次/月免费鉴定', '优先竞拍', '专属顾问'] },
                { level: '钻石', color: 'border-cyan-400', perks: ['无限鉴定', 'VIP夜场', '私人洽购'] },
              ].map(m => (
                <div key={m.level} className={`p-5 rounded-2xl border-2 ${m.color} bg-white/5 backdrop-blur`}>
                  <p className="font-bold text-lg mb-2">{m.level}会员</p>
                  <ul className="space-y-1">
                    {m.perks.map(p => (
                      <li key={p} className="text-sm text-gray-400 flex items-center gap-1.5">
                        <TrendingUp size={12} className="text-gold-400" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Upcoming Exhibitions */}
      <section className="bg-art-cream py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-gold-600 font-medium mb-2">EXHIBITIONS</p>
              <h2 className="section-title">近期展览活动</h2>
              <p className="section-subtitle mb-0">线上线下精品展览，与艺术零距离</p>
            </div>
            <Button variant="ghost" onClick={() => navigate('/exhibitions')} className="text-gold-600">
              全部展览 <ArrowRight size={16} className="ml-1" />
            </Button>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {exhibitions.slice(0, 3).map(ex => (
              <div key={ex.id} className="card overflow-hidden cursor-pointer group" onClick={() => navigate(`/exhibitions/${ex.id}`)}>
                <div className="aspect-video overflow-hidden">
                  <img src={ex.coverImage} alt={ex.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-5">
                  <div className="flex gap-1.5 mb-2">
                    {ex.online && <Badge variant="info">线上</Badge>}
                    {ex.offline && <Badge variant="gold">线下</Badge>}
                    {ex.registered && <Badge variant="success">已报名</Badge>}
                  </div>
                  <h3 className="font-bold text-art-accent text-lg mb-2">{ex.title}</h3>
                  <p className="text-sm text-gray-500 line-clamp-2 mb-3">{ex.description}</p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">{ex.location}</span>
                    <span className="text-gold-600 font-medium">{ex.registeredCount}/{ex.capacity} 人</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="max-w-2xl mx-auto">
          <Palette className="w-16 h-16 text-gold-500 mx-auto mb-6" />
          <h2 className="text-3xl md:text-4xl font-bold font-serif text-art-accent mb-4">
            开启您的艺术收藏之旅
          </h2>
          <p className="text-gray-500 mb-8">
            立即注册 ArtVault，免费获得首次AI鉴定服务，发现更多值得收藏的艺术珍品。
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="lg" onClick={() => navigate('/upload')}>
              <Sparkles size={18} className="mr-2" />
              上传艺术品免费鉴定
            </Button>
            <Button size="lg" variant="secondary" onClick={() => navigate('/artworks')}>
              浏览艺术市场
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
