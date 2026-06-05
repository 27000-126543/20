import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Calendar, MapPin, Users, Monitor, Building2, Ticket, QrCode,
  Clock, Heart, ChevronRight, Share2, UserCheck, Package
} from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { Progress } from '@/components/ui/Progress'
import { formatDate, formatDateTime, cn, formatPriceShort } from '@/lib/utils'
import { showToast } from '@/components/ui/Toast'
import { ArtworkCard } from '@/components/ArtworkCard'

export default function ExhibitionDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { exhibitions, artworks, registerExhibition } = useAppStore()
  const ex = exhibitions.find(e => e.id === id) || exhibitions[0]
  const [showTicket, setShowTicket] = useState(false)

  const handleRegister = () => {
    const ok = registerExhibition(ex.id)
    if (ok) showToast('报名成功！电子门票已生成', 'success')
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button onClick={() => navigate(-1)} className="text-gray-500 hover:text-art-accent mb-6 flex items-center gap-1">
        ← 返回展览列表
      </button>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card className="overflow-hidden">
            <div className="aspect-[21/9] overflow-hidden relative">
              <img src={ex.coverImage} alt="" className="w-full h-full object-cover" />
              <div className="absolute top-4 left-4 flex gap-2">
                {ex.online && <Badge variant="info"><Monitor size={10} className="mr-1" />线上展览</Badge>}
                {ex.offline && <Badge variant="gold"><Building2 size={10} className="mr-1" />线下展览</Badge>}
              </div>
            </div>
            <div className="p-6 md:p-8">
              <h1 className="text-3xl md:text-4xl font-bold text-art-accent mb-4">{ex.title}</h1>
              <p className="text-gray-600 leading-relaxed mb-6">{ex.description}</p>

              <div className="grid sm:grid-cols-2 gap-4 mb-6">
                <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl">
                  <Calendar className="text-gold-500 mt-0.5 shrink-0" size={20} />
                  <div>
                    <p className="text-xs text-gray-500 mb-0.5">展览时间</p>
                    <p className="font-semibold text-gray-800">{formatDate(ex.startTime)} - {formatDate(ex.endTime)}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl">
                  <MapPin className="text-gold-500 mt-0.5 shrink-0" size={20} />
                  <div>
                    <p className="text-xs text-gray-500 mb-0.5">展览地点</p>
                    <p className="font-semibold text-gray-800">{ex.location}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl">
                  <Users className="text-gold-500 mt-0.5 shrink-0" size={20} />
                  <div>
                    <p className="text-xs text-gray-500 mb-0.5">报名情况</p>
                    <p className="font-semibold text-gray-800">{ex.registeredCount} / {ex.capacity} 人</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl">
                  <Ticket className="text-gold-500 mt-0.5 shrink-0" size={20} />
                  <div>
                    <p className="text-xs text-gray-500 mb-0.5">报名状态</p>
                    <p className="font-semibold">
                      {ex.checkedIn ? <span className="text-green-600">已签到</span> : ex.registered ? <span className="text-gold-600">已报名</span> : <span className="text-gray-600">未报名</span>}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mb-2 flex justify-between text-sm">
                <span className="text-gray-500">报名进度</span>
                <span className="font-medium text-art-accent">{Math.round(ex.registeredCount / ex.capacity * 100)}%</span>
              </div>
              <Progress value={(ex.registeredCount / ex.capacity) * 100} />
            </div>
          </Card>

          <Card className="p-6 md:p-8">
            <h2 className="text-xl font-bold text-art-accent mb-4">展览亮点作品</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {artworks.slice(0, 3).map(a => (
                <ArtworkCard key={a.id} artwork={a} />
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6 sticky top-20">
            {ex.registered ? (
              <>
                <div className="text-center mb-5">
                  <div className="w-16 h-16 mx-auto rounded-full bg-green-50 flex items-center justify-center mb-3">
                    <UserCheck className="text-green-500" size={32} />
                  </div>
                  <h3 className="font-bold text-art-accent text-lg">您已成功报名</h3>
                  <p className="text-sm text-gray-500 mt-1">展览开始前将收到提醒通知</p>
                </div>
                <Button variant="secondary" className="w-full mb-3" onClick={() => setShowTicket(true)}>
                  <QrCode size={16} className="mr-2" /> 查看电子门票
                </Button>
                <Button variant="ghost" className="w-full">
                  <Share2 size={16} className="mr-2" /> 分享给好友
                </Button>
              </>
            ) : (
              <>
                <div className="text-center mb-5">
                  <Ticket className="w-12 h-12 text-gold-500 mx-auto mb-3" />
                  <h3 className="font-bold text-art-accent text-lg">立即报名参加</h3>
                  <p className="text-sm text-gray-500 mt-1">名额有限，先到先得</p>
                </div>
                <Button className="w-full mb-3" size="lg" onClick={handleRegister}>
                  <Ticket size={18} className="mr-2" /> 免费报名
                </Button>
                <p className="text-xs text-gray-400 text-center">
                  已有 {ex.registeredCount} 人报名
                </p>
              </>
            )}
          </Card>

          <Card className="p-6">
            <h3 className="font-bold text-art-accent mb-4">温馨提示</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-start gap-2">
                <span className="text-gold-500 mt-0.5">•</span>
                请妥善保管电子门票，入场时需扫码验证
              </li>
              <li className="flex items-start gap-2">
                <span className="text-gold-500 mt-0.5">•</span>
                线下展览请提前15分钟到达现场
              </li>
              <li className="flex items-start gap-2">
                <span className="text-gold-500 mt-0.5">•</span>
                场内禁止使用闪光灯拍摄
              </li>
              <li className="flex items-start gap-2">
                <span className="text-gold-500 mt-0.5">•</span>
                金卡及以上会员可享VIP导览服务
              </li>
            </ul>
          </Card>
        </div>
      </div>

      <Modal open={showTicket} onClose={() => setShowTicket(false)} title="电子门票" size="sm">
        <div className="text-center">
          <div className="bg-gradient-to-br from-gold-50 via-white to-gold-50 rounded-2xl p-6 border-2 border-gold-200">
            <Ticket className="w-12 h-12 text-gold-500 mx-auto mb-3" />
            <h3 className="font-bold text-art-accent text-xl mb-1">{ex.title}</h3>
            <p className="text-sm text-gray-500 mb-5">电子门票 · 入场凭证</p>

            <div className="w-48 h-48 mx-auto bg-white rounded-xl p-4 border border-gray-100 mb-5 flex items-center justify-center">
              <div className="grid grid-cols-8 gap-0.5 w-full h-full">
                {Array.from({ length: 64 }).map((_, i) => (
                  <div key={i} className={cn(
                    'rounded-sm',
                    (ex.ticketCode || 'ART').charCodeAt(i % 10) % 3 === 0 ? 'bg-art-accent' : 'bg-white'
                  )} />
                ))}
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 text-left space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">门票编号</span>
                <span className="font-mono font-semibold">{ex.ticketId || 'TK-' + Date.now()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">门票码</span>
                <span className="font-mono font-semibold text-gold-600">{ex.ticketCode || 'ART-' + Math.random().toString(36).slice(2, 8).toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">时间</span>
                <span>{formatDate(ex.startTime)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">地点</span>
                <span className="text-right max-w-[60%]">{ex.location}</span>
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  )
}
