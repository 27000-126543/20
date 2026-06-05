import { useState } from 'react'
import {
  Package, CreditCard, Truck, FileCheck, MapPin, Clock, CheckCircle2,
  ChevronRight, QrCode, Shield, Banknote
} from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { formatPrice, formatDateTime, formatDate, cn } from '@/lib/utils'
import { showToast } from '@/components/ui/Toast'
import type { Payment, Logistics } from '@/types'

export default function OrdersPage() {
  const { payments, logistics, auctions, currentUser, payOrder } = useAppStore()
  const [tab, setTab] = useState<'payments' | 'logistics'>('payments')
  const [showPay, setShowPay] = useState(false)
  const [showLogistics, setShowLogistics] = useState<Logistics | null>(null)
  const [currentPayment, setCurrentPayment] = useState<Payment | null>(null)

  const handlePay = (method: string) => {
    if (currentPayment) {
      payOrder(currentPayment.id, method)
      showToast(`支付成功！已通过${method}完成支付`, 'success')
      setShowPay(false)
    }
  }

  const statusColor = (status: string): 'success' | 'warning' | 'info' | 'default' => {
    switch (status) {
      case '已支付': case '已签收': return 'success'
      case '待支付': case '待取件': return 'warning'
      case '处理中': case '运输中': case '派送中': return 'info'
      default: return 'default'
    }
  }

  const logisticsSteps = [
    { key: '待取件', label: '等待取件' },
    { key: '已取件', label: '已取件' },
    { key: '运输中', label: '运输中' },
    { key: '派送中', label: '派送中' },
    { key: '已签收', label: '已签收' },
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-art-accent mb-2">我的订单</h1>
        <p className="text-gray-500">管理您的拍卖订单、支付记录与物流动态</p>
      </div>

      <div className="flex gap-1 p-1 bg-gray-100 rounded-xl mb-8 w-fit">
        <button onClick={() => setTab('payments')} className={cn(
          'px-5 py-2.5 rounded-lg font-medium transition-all text-sm flex items-center gap-2',
          tab === 'payments' ? 'bg-white shadow text-art-accent' : 'text-gray-500'
        )}>
          <CreditCard size={16} /> 支付订单
          <Badge variant="warning" className="ml-1">{payments.filter(p => p.status === '待支付').length}</Badge>
        </button>
        <button onClick={() => setTab('logistics')} className={cn(
          'px-5 py-2.5 rounded-lg font-medium transition-all text-sm flex items-center gap-2',
          tab === 'logistics' ? 'bg-white shadow text-art-accent' : 'text-gray-500'
        )}>
          <Truck size={16} /> 物流追踪
          <Badge variant="info" className="ml-1">{logistics.filter(l => ['运输中', '派送中'].includes(l.status)).length}</Badge>
        </button>
      </div>

      {tab === 'payments' && (
        <div className="space-y-4">
          {payments.length === 0 ? (
            <Card className="p-12 text-center">
              <CreditCard className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">暂无支付订单</p>
            </Card>
          ) : (
            payments.map(p => {
              const auc = auctions.find(a => a.id === p.orderId)
              return (
                <Card key={p.id} className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex gap-4">
                      {auc && (
                        <img src={auc.artwork.images[0]} alt="" className="w-24 h-24 rounded-xl object-cover" />
                      )}
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-art-accent text-lg">
                            {auc ? auc.artwork.title : `订单 ${p.id}`}
                          </h3>
                          <Badge variant={statusColor(p.status)}>{p.status}</Badge>
                        </div>
                        <p className="text-sm text-gray-500 mb-1">
                          订单编号：{p.orderId.toUpperCase()}
                        </p>
                        <p className="text-sm text-gray-500">
                          创建时间：{formatDateTime(p.createTime)}
                        </p>
                        {p.paidTime && (
                          <p className="text-sm text-green-600 mt-1">
                            支付完成：{formatDateTime(p.paidTime)}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500 mb-1">应付金额</p>
                      <p className="text-3xl font-bold text-gold-600">{formatPrice(p.amount)}</p>
                      {p.status === '待支付' && (
                        <Button size="sm" className="mt-3" onClick={() => { setCurrentPayment(p); setShowPay(true) }}>
                          <Banknote size={16} className="mr-1" /> 立即支付
                        </Button>
                      )}
                      {p.status === '已支付' && (
                        <Button size="sm" variant="secondary" className="mt-3" onClick={() => {
                          const l = logistics.find(l => l.orderId === p.orderId)
                          if (l) setShowLogistics(l)
                        }}>
                          <Truck size={16} className="mr-1" /> 查看物流
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              )
            })
          )}
        </div>
      )}

      {tab === 'logistics' && (
        <div className="space-y-4">
          {logistics.length === 0 ? (
            <Card className="p-12 text-center">
              <Truck className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">暂无物流订单</p>
            </Card>
          ) : (
            logistics.map(l => (
              <Card key={l.id} className="p-5 cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setShowLogistics(l)}>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-gold-50 text-gold-600 flex items-center justify-center">
                    <Truck size={28} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-art-accent">{l.artworkTitle}</h3>
                      <Badge variant={statusColor(l.status)}>{l.status}</Badge>
                    </div>
                    <p className="text-sm text-gray-500">
                      {l.carrier} · 运单号 {l.trackingNo}
                    </p>
                    <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                      <MapPin size={12} /> {l.currentLocation}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">预计送达</p>
                    <p className="font-semibold text-art-accent">{formatDate(l.estimatedArrival)}</p>
                  </div>
                  <ChevronRight size={20} className="text-gray-400" />
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      <Modal open={showPay} onClose={() => setShowPay(false)} title="订单支付" size="sm">
        {currentPayment && (
          <div className="space-y-5">
            <div className="p-5 bg-gradient-to-br from-gold-50 to-amber-50 rounded-xl text-center">
              <p className="text-sm text-gold-600 mb-1">应付金额</p>
              <p className="text-4xl font-bold text-gold-700">{formatPrice(currentPayment.amount)}</p>
              <p className="text-xs text-gray-500 mt-2">订单号 {currentPayment.orderId.toUpperCase()}</p>
            </div>

            <p className="font-semibold text-gray-800">选择支付方式</p>
            <div className="space-y-2">
              {[
                { id: '银行转账', icon: <Banknote size={20} />, desc: '支持所有主流银行' },
                { id: '支付宝', icon: <CreditCard size={20} />, desc: '即时到账' },
                { id: '微信支付', icon: <Shield size={20} />, desc: '安全便捷' },
              ].map(m => (
                <button
                  key={m.id}
                  onClick={() => handlePay(m.id)}
                  className="w-full flex items-center gap-4 p-4 rounded-xl border border-gray-200 hover:border-gold-400 hover:bg-gold-50/30 transition-all text-left"
                >
                  <div className="w-10 h-10 rounded-lg bg-gold-50 text-gold-600 flex items-center justify-center">
                    {m.icon}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800">{m.id}</p>
                    <p className="text-xs text-gray-500">{m.desc}</p>
                  </div>
                  <ChevronRight size={18} className="text-gray-400" />
                </button>
              ))}
            </div>

            <div className="bg-blue-50 p-3 rounded-xl text-sm text-blue-700 flex gap-2 items-start">
              <Shield size={16} className="mt-0.5 shrink-0" />
              <span>所有交易由平台担保，物流完成后7天放款至卖家账户，确保您的权益。</span>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={!!showLogistics} onClose={() => setShowLogistics(null)} title="物流追踪" size="lg">
        {showLogistics && (
          <div>
            <div className="p-5 bg-gradient-to-br from-gold-50 to-amber-50 rounded-xl mb-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-bold text-art-accent text-lg">{showLogistics.artworkTitle}</p>
                  <p className="text-sm text-gray-500">
                    {showLogistics.carrier} · 运单号 {showLogistics.trackingNo}
                  </p>
                </div>
                <Badge variant={statusColor(showLogistics.status)} className="text-base px-4 py-1.5">
                  {showLogistics.status}
                </Badge>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin size={14} /> 当前位置：{showLogistics.currentLocation}
                <span className="mx-2 text-gray-300">|</span>
                <Clock size={14} /> 预计 {formatDate(showLogistics.estimatedArrival)} 送达
              </div>
            </div>

            <div className="flex items-center justify-between mb-6 px-2">
              {logisticsSteps.map((s, i) => {
                const currentIdx = logisticsSteps.findIndex(x => x.key === showLogistics.status)
                const active = i <= currentIdx
                return (
                  <div key={s.key} className="flex items-center flex-1 last:flex-none">
                    <div className="flex flex-col items-center">
                      <div className={cn(
                        'w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold',
                        active
                          ? 'bg-gradient-to-br from-gold-400 to-gold-600 text-white shadow-lg shadow-gold-500/30'
                          : 'bg-gray-100 text-gray-400'
                      )}>
                        {active ? <CheckCircle2 size={16} /> : i + 1}
                      </div>
                      <p className={cn('text-xs mt-1.5', active ? 'text-gold-600 font-medium' : 'text-gray-400')}>
                        {s.label}
                      </p>
                    </div>
                    {i < logisticsSteps.length - 1 && (
                      <div className={cn(
                        'flex-1 h-0.5 mx-2 mb-4',
                        i < currentIdx ? 'bg-gold-400' : 'bg-gray-200'
                      )} />
                    )}
                  </div>
                )
              })}
            </div>

            <div>
              <p className="font-semibold text-gray-800 mb-3">物流详情</p>
              <div className="space-y-0">
                {[...showLogistics.history].reverse().map((h, i) => (
                  <div key={i} className="flex gap-4 pb-5 relative">
                    <div className="flex flex-col items-center">
                      <div className={cn(
                        'w-3 h-3 rounded-full',
                        i === 0 ? 'bg-gold-500 ring-4 ring-gold-100' : 'bg-gray-300'
                      )} />
                      {i < showLogistics.history.length - 1 && (
                        <div className="w-0.5 flex-1 bg-gray-100 mt-1" />
                      )}
                    </div>
                    <div className="flex-1 pb-2">
                      <p className={cn('text-sm', i === 0 ? 'font-semibold text-art-accent' : 'text-gray-600')}>
                        {h.description}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                        <MapPin size={10} /> {h.location}
                        <Clock size={10} /> {formatDateTime(h.time)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
