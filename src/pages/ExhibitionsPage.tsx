import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Calendar, MapPin, Users, Monitor, Building2, Ticket, QrCode,
  UserCheck, Clock, Heart, ChevronRight, Search, Filter
} from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { Progress } from '@/components/ui/Progress'
import { formatDate, formatDateTime, cn } from '@/lib/utils'
import { showToast } from '@/components/ui/Toast'

export default function ExhibitionsPage() {
  const navigate = useNavigate()
  const { exhibitions, registerExhibition } = useAppStore()
  const [tab, setTab] = useState<'all' | 'online' | 'offline' | 'registered'>('all')
  const [selected, setSelected] = useState<typeof exhibitions[0] | null>(null)
  const [showTicket, setShowTicket] = useState(false)
  const [showCheckIn, setShowCheckIn] = useState(false)
  const [checkInCode, setCheckInCode] = useState('')
  const { checkInExhibition } = useAppStore()

  const filtered = exhibitions.filter(e => {
    if (tab === 'online') return e.online
    if (tab === 'offline') return e.offline
    if (tab === 'registered') return e.registered
    return true
  })

  const handleRegister = (id: string) => {
    const ok = registerExhibition(id)
    if (ok) {
      showToast('报名成功！电子门票已生成', 'success')
      const ex = exhibitions.find(e => e.id === id)
      if (ex) setSelected({ ...ex, registered: true })
    }
  }

  const handleCheckIn = () => {
    if (!checkInCode.trim()) {
      showToast('请输入或扫描门票码', 'warning')
      return
    }
    const ex = exhibitions.find(e => e.ticketCode === checkInCode.trim().toUpperCase())
    if (ex) {
      checkInExhibition(checkInCode.trim().toUpperCase())
      showToast(`签到成功！欢迎参加《${ex.title}》`, 'success')
      setShowCheckIn(false)
      setCheckInCode('')
    } else {
      showToast('门票码无效，请检查', 'error')
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-art-accent mb-2">展览活动</h1>
          <p className="text-gray-500">线上线下精品展览，与艺术零距离接触</p>
        </div>
        <Button variant="secondary" onClick={() => setShowCheckIn(true)}>
          <QrCode size={16} className="mr-2" /> 扫码签到
        </Button>
      </div>

      <div className="flex flex-wrap gap-1 p-1 bg-gray-100 rounded-xl w-fit mb-8">
        {[
          { id: 'all', label: '全部展览', icon: <Calendar size={14} /> },
          { id: 'online', label: '线上展览', icon: <Monitor size={14} /> },
          { id: 'offline', label: '线下展览', icon: <Building2 size={14} /> },
          { id: 'registered', label: '我的报名', icon: <Ticket size={14} /> },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id as any)} className={cn(
            'px-4 py-2.5 rounded-lg font-medium transition-all text-sm flex items-center gap-2',
            tab === t.id ? 'bg-white shadow text-art-accent' : 'text-gray-500 hover:text-gray-700'
          )}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card className="p-16 text-center">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">暂无展览活动</p>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(ex => (
            <Card key={ex.id} className="overflow-hidden group cursor-pointer" onClick={() => navigate(`/exhibitions/${ex.id}`)}>
              <div className="aspect-video overflow-hidden relative">
                <img src={ex.coverImage} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute top-3 left-3 flex gap-1.5">
                  {ex.online && <Badge variant="info"><Monitor size={10} className="mr-1" />线上</Badge>}
                  {ex.offline && <Badge variant="gold"><Building2 size={10} className="mr-1" />线下</Badge>}
                  {ex.registered && <Badge variant="success"><UserCheck size={10} className="mr-1" />已报名</Badge>}
                  {ex.checkedIn && <Badge variant="success">已签到</Badge>}
                </div>
              </div>
              <div className="p-5">
                <h3 className="font-bold text-art-accent text-lg mb-2 line-clamp-1">{ex.title}</h3>
                <p className="text-sm text-gray-500 line-clamp-2 mb-3 h-10">{ex.description}</p>
                <div className="space-y-1.5 text-sm text-gray-500 mb-4">
                  <div className="flex items-center gap-2">
                    <Calendar size={14} />
                    <span>{formatDate(ex.startTime)} - {formatDate(ex.endTime)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin size={14} />
                    <span className="line-clamp-1">{ex.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users size={14} />
                    <span>已报名 {ex.registeredCount} / {ex.capacity} 人</span>
                  </div>
                </div>
                <Progress value={(ex.registeredCount / ex.capacity) * 100} className="mb-4" />
                {!ex.registered ? (
                  <Button className="w-full" onClick={(e) => { e.stopPropagation(); handleRegister(ex.id) }}>
                    <Ticket size={16} className="mr-2" /> 立即报名
                  </Button>
                ) : (
                  <Button variant="secondary" className="w-full" onClick={(e) => { e.stopPropagation(); setSelected(ex); setShowTicket(true) }}>
                    <QrCode size={16} className="mr-2" /> 查看电子门票
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={showTicket} onClose={() => setShowTicket(false)} title="电子门票" size="sm">
        {selected && (
          <div className="text-center">
            <div className="bg-gradient-to-br from-gold-50 via-white to-gold-50 rounded-2xl p-6 border-2 border-gold-200">
              <Ticket className="w-12 h-12 text-gold-500 mx-auto mb-3" />
              <h3 className="font-bold text-art-accent text-xl mb-1">{selected.title}</h3>
              <p className="text-sm text-gray-500 mb-5">电子门票 · 入场凭证</p>

              <div className="w-48 h-48 mx-auto bg-white rounded-xl p-4 border border-gray-100 mb-5 flex items-center justify-center">
                <div className="grid grid-cols-8 gap-0.5 w-full h-full">
                  {Array.from({ length: 64 }).map((_, i) => (
                    <div key={i} className={cn(
                      'rounded-sm',
                      (selected.ticketCode || '').charCodeAt(i % 10) % 3 === 0 ? 'bg-art-accent' : 'bg-white'
                    )} />
                  ))}
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-4 text-left space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">门票编号</span>
                  <span className="font-mono font-semibold">{selected.ticketId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">门票码</span>
                  <span className="font-mono font-semibold text-gold-600">{selected.ticketCode}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">展览时间</span>
                  <span>{formatDate(selected.startTime)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">展览地点</span>
                  <span className="text-right max-w-[60%]">{selected.location}</span>
                </div>
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-4">请在展览现场出示此门票扫码入场</p>
          </div>
        )}
      </Modal>

      <Modal open={showCheckIn} onClose={() => setShowCheckIn(false)} title="现场扫码签到" size="sm">
        <div className="space-y-5">
          <div className="aspect-square bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 flex items-center justify-center">
            <div className="text-center">
              <QrCode className="w-16 h-16 text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-gray-500">请将门票二维码对准扫描框</p>
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">或手动输入门票码</p>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="请输入门票码，如 ART-2024-..."
                value={checkInCode}
                onChange={e => setCheckInCode(e.target.value)}
                className="flex-1 px-4 py-3 rounded-lg border border-gray-200 outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20"
              />
              <Button onClick={handleCheckIn}>签到</Button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  )
}
