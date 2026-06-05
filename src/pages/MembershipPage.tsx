import { useState } from 'react'
import {
  Crown, Shield, Gem, Sparkles, Check, ChevronRight, Gift,
  Users, TrendingUp, Clock, Star, Phone
} from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Progress } from '@/components/ui/Progress'
import { formatPriceShort, cn, memberColor } from '@/lib/utils'
import { showToast } from '@/components/ui/Toast'

const levels = [
  {
    level: '普通', minAmount: 0, minCount: 0, color: 'from-gray-400 to-gray-500', perks: [
      { icon: Shield, title: '基础AI鉴定', desc: '每月1次免费AI鉴定服务', unlocked: true },
      { icon: Users, title: '参与公开拍卖', desc: '可参与平台全部公开拍卖', unlocked: true },
      { icon: Shield, title: '收藏库管理', desc: '基础收藏库管理功能', unlocked: true },
    ]
  },
  {
    level: '银卡', minAmount: 100000, minCount: 5, color: 'from-gray-300 to-gray-400', perks: [
      { icon: Shield, title: '3次免费鉴定', desc: '每月3次免费AI鉴定', unlocked: true },
      { icon: Clock, title: '优先客服响应', desc: '客服优先处理您的问题', unlocked: true },
      { icon: Gift, title: '会员专属活动', desc: '银卡及以上专属活动邀请', unlocked: true },
    ]
  },
  {
    level: '金卡', minAmount: 1000000, minCount: 20, color: 'from-gold-400 to-gold-600', perks: [
      { icon: Shield, title: '10次专家鉴定', desc: '每月10次专家级鉴定服务', unlocked: true },
      { icon: Gem, title: '热门拍品优先', desc: '热门拍品优先入场权', unlocked: true },
      { icon: Users, title: '专属收藏顾问', desc: '1对1收藏顾问服务', unlocked: true },
    ]
  },
  {
    level: '钻石', minAmount: 10000000, minCount: 100, color: 'from-cyan-400 to-blue-500', perks: [
      { icon: Shield, title: '无限次鉴定', desc: '无限次专家团队鉴定', unlocked: true },
      { icon: Gem, title: 'VIP夜场专拍', desc: 'VIP夜场拍卖参与资格', unlocked: true },
      { icon: Crown, title: '私人洽购服务', desc: 'VIP私人洽购对接服务', unlocked: true },
    ]
  },
]

export default function MembershipPage() {
  const { currentUser } = useAppStore()
  const [showUpgrade, setShowUpgrade] = useState(false)

  if (!currentUser) {
    return <div className="text-center py-20"><p className="text-gray-500">请先登录</p></div>
  }

  const currentLevelIndex = levels.findIndex(l => l.level === currentUser.memberLevel)
  const nextLevel = levels[currentLevelIndex + 1] || null
  const progressAmount = nextLevel
    ? Math.min(100, (currentUser.totalTradeAmount / nextLevel.minAmount) * 100)
    : 100
  const progressCount = nextLevel
    ? Math.min(100, (currentUser.collectionCount / nextLevel.minCount) * 100)
    : 100

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-art-accent mb-2">会员中心</h1>
        <p className="text-gray-500">尊享会员礼遇，解锁专属权益</p>
      </div>

      <Card className="p-6 md:p-10 mb-8 relative overflow-hidden bg-gradient-to-br from-art-accent via-art-dark to-black text-white">
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-gold-400 rounded-full blur-3xl opacity-20" />
        <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-gold-500 rounded-full blur-3xl opacity-10" />
        <div className="relative grid md:grid-cols-2 gap-8 items-center">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img src={currentUser.avatar} alt="" className="w-16 h-16 rounded-full border-2 border-gold-400" />
              <div>
                <p className="text-2xl font-bold">{currentUser.username}</p>
                <Badge variant="gold" className="mt-1">
                  <Crown size={12} className="mr-1" />
                  {currentUser.memberLevel}会员
                </Badge>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-6">
              <div>
                <p className="text-xs text-gray-400 mb-1">累计交易额</p>
                <p className="text-xl font-bold text-gold-400">{formatPriceShort(currentUser.totalTradeAmount)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-1">藏品数量</p>
                <p className="text-xl font-bold text-gold-400">{currentUser.collectionCount}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-1">免费鉴定次数</p>
                <p className="text-xl font-bold text-gold-400">{currentUser.freeAuthCount}</p>
              </div>
            </div>
          </div>
          <div>
            {nextLevel ? (
              <div className="bg-white/5 backdrop-blur rounded-xl p-5 border border-white/10">
                <div className="flex items-center justify-between mb-3">
                  <p className="font-semibold flex items-center gap-2">
                    <Sparkles className="text-gold-400" size={18} />
                    距离升级 {nextLevel.level}会员
                  </p>
                  <span className="text-gold-400 font-bold">{Math.round((progressAmount + progressCount) / 2)}%</span>
                </div>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs text-gray-400 mb-1">
                      <span>交易额进度</span>
                      <span>{formatPriceShort(currentUser.totalTradeAmount)} / {formatPriceShort(nextLevel.minAmount)}</span>
                    </div>
                    <Progress value={progressAmount} />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs text-gray-400 mb-1">
                      <span>藏品数量进度</span>
                      <span>{currentUser.collectionCount} / {nextLevel.minCount} 件</span>
                    </div>
                    <Progress value={progressCount} color="blue" />
                  </div>
                </div>
                <Button size="sm" className="w-full mt-4" onClick={() => setShowUpgrade(true)}>
                  <TrendingUp size={14} className="mr-1" /> 查看升级攻略
                </Button>
              </div>
            ) : (
              <div className="bg-gradient-to-br from-gold-500/20 to-gold-400/10 backdrop-blur rounded-xl p-5 border border-gold-400/30 text-center">
                <Crown className="w-12 h-12 text-gold-400 mx-auto mb-3" />
                <p className="font-bold text-gold-400 text-lg mb-1">钻石会员</p>
                <p className="text-sm text-gray-300">恭喜您已达到最高会员等级，享受全部平台权益！</p>
              </div>
            )}
          </div>
        </div>
      </Card>

      <h2 className="text-xl font-bold text-art-accent mb-5">会员等级与权益</h2>
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {levels.map((l, i) => {
          const isCurrent = l.level === currentUser.memberLevel
          const isPast = i < currentLevelIndex
          return (
            <Card key={l.level} className={cn(
              'p-6 relative overflow-hidden transition-all',
              isCurrent && 'ring-2 ring-gold-400 shadow-xl'
            )}>
              {isCurrent && (
                <div className="absolute top-3 right-3">
                  <Badge variant="gold">当前等级</Badge>
                </div>
              )}
              <div className={cn(
                'w-14 h-14 rounded-2xl flex items-center justify-center mb-4 bg-gradient-to-br text-white shadow-lg',
                l.color
              )}>
                <Crown size={26} />
              </div>
              <h3 className="text-xl font-bold text-art-accent mb-1">{l.level}会员</h3>
              <p className="text-sm text-gray-500 mb-4">
                {l.level === '普通' ? '新用户默认等级' : `累计交易 ${formatPriceShort(l.minAmount)}+ 或 ${l.minCount} 件藏品`}
              </p>
              <div className="space-y-3">
                {l.perks.map((p, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className={cn(
                      'w-8 h-8 rounded-lg flex items-center justify-center shrink-0',
                      isCurrent || isPast ? 'bg-gold-50 text-gold-600' : 'bg-gray-100 text-gray-400'
                    )}>
                      <p.icon size={16} />
                    </div>
                    <div>
                      <p className={cn('text-sm font-medium', isCurrent || isPast ? 'text-gray-800' : 'text-gray-500')}>{p.title}</p>
                      <p className="text-xs text-gray-400">{p.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )
        })}
      </div>

      <Card className="p-6 md:p-8">
        <h2 className="text-xl font-bold text-art-accent mb-5 flex items-center gap-2">
          <Gift className="text-gold-500" /> 专属礼遇
        </h2>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { icon: Shield, title: '免费鉴定', desc: `${currentUser.freeAuthCount}次专家鉴定权益待使用`, action: '立即使用' },
            { icon: Star, title: '生日礼遇', desc: '生日当月享专属礼品与双倍积分', action: '查看详情' },
            { icon: Phone, title: '专属客服', desc: `${currentUser.memberLevel}会员专属VIP客服通道`, action: '联系客服' },
          ].map((g, i) => (
            <div key={i} className="p-5 rounded-xl border border-gray-100 hover:border-gold-200 hover:bg-gold-50/30 transition-all">
              <div className="w-10 h-10 rounded-xl bg-gold-50 text-gold-600 flex items-center justify-center mb-3">
                <g.icon size={20} />
              </div>
              <h4 className="font-semibold text-art-accent mb-1">{g.title}</h4>
              <p className="text-sm text-gray-500 mb-3">{g.desc}</p>
              <button onClick={() => showToast(`正在为您跳转：${g.title}`, 'info')} className="text-sm text-gold-600 font-medium flex items-center gap-1 hover:gap-2 transition-all">
                {g.action} <ChevronRight size={14} />
              </button>
            </div>
          ))}
        </div>
      </Card>

      <div
        className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${showUpgrade ? '' : 'hidden'}`}
        onClick={() => setShowUpgrade(false)}
      >
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
        <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl p-6 md:p-8" onClick={e => e.stopPropagation()}>
          <h3 className="text-xl font-bold text-art-accent mb-4 flex items-center gap-2">
            <TrendingUp className="text-gold-500" /> 升级攻略
          </h3>
          <div className="space-y-3 text-sm text-gray-600">
            <p>• 在平台参与拍卖成交，累计交易额自动计入升级进度</p>
            <p>• 将上传鉴定通过的艺术品纳入收藏库，增加收藏数量</p>
            <p>• 推荐好友注册并成交，可加速升级进度</p>
            <p>• 参与平台举办的线上线下展览活动可获得额外积分</p>
            <p>• 等级每月1日自动计算更新，系统自动推送升级通知</p>
          </div>
          <Button className="w-full mt-6" onClick={() => setShowUpgrade(false)}>
            我知道了
          </Button>
        </div>
      </div>
    </div>
  )
}
