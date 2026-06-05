import { useState } from 'react'
import {
  LayoutDashboard, TrendingUp, Users, Truck, Shield, Filter,
  BarChart3, PieChart, Activity, Calendar, Download, Sparkles,
  FileBarChart, ChevronDown, ArrowUpRight, ArrowDownRight, AlertCircle
} from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Select } from '@/components/ui/Input'
import { StatCard } from '@/components/ui/StatCard'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, PieChart as RePie, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, AreaChart, Area
} from 'recharts'
import { mockDashboard, mockPrediction, mockMonthlyReport, categories } from '@/data/mockData'
import { formatPriceShort, exportToCSV, cn } from '@/lib/utils'
import { showToast } from '@/components/ui/Toast'

const COLORS = ['#eab308', '#ca9604', '#a17403', '#7a5604', '#64460a', '#563b0f', '#d97706', '#b45309', '#92400e', '#78350f']

export default function AdminPage() {
  const [tab, setTab] = useState<'overview' | 'prediction' | 'report'>('overview')
  const [timeRange, setTimeRange] = useState('30d')
  const [categoryFilter, setCategoryFilter] = useState('')

  const handleExport = () => {
    const data = mockMonthlyReport.categoryStats.map(s => ({
      品类: s.category,
      成交量: s.volume,
      成交额: s.revenue,
      均价: s.avgPrice,
    }))
    exportToCSV(data, `月度运营报表_${mockMonthlyReport.month}.csv`)
    showToast('报表导出成功', 'success')
  }

  const d = mockDashboard
  const p = mockPrediction
  const r = mockMonthlyReport

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-art-accent mb-2">管理员看板</h1>
          <p className="text-gray-500">实时监控平台运营数据与市场趋势</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Select value={timeRange} onChange={e => setTimeRange(e.target.value)}
            options={[
              { value: '7d', label: '近7天' },
              { value: '30d', label: '近30天' },
              { value: '90d', label: '近90天' },
              { value: '1y', label: '近一年' },
            ]} className="w-32"
          />
          <Select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}
            options={categories.map(c => ({ value: c, label: c }))}
            placeholder="全部品类" className="w-36"
          />
          <Button variant="secondary" onClick={handleExport}>
            <Download size={16} className="mr-2" /> 导出报表
          </Button>
        </div>
      </div>

      <div className="flex gap-1 p-1 bg-gray-100 rounded-xl mb-8 w-fit">
        {[
          { id: 'overview', label: '运营概览', icon: <LayoutDashboard size={16} /> },
          { id: 'prediction', label: 'AI趋势预测', icon: <Sparkles size={16} /> },
          { id: 'report', label: '月度报表', icon: <FileBarChart size={16} /> },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id as any)} className={cn(
            'px-5 py-2.5 rounded-lg font-medium transition-all text-sm flex items-center gap-2',
            tab === t.id ? 'bg-white shadow text-art-accent' : 'text-gray-500 hover:text-gray-700'
          )}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            <StatCard label="成交总额" value={formatPriceShort(d.totalRevenue)} change={d.revenueChange} icon={<TrendingUp size={22} />} />
            <StatCard label="拍卖总数" value={d.totalAuctions.toString()} change={d.auctionChange} icon={<BarChart3 size={22} />} />
            <StatCard label="用户总数" value={d.totalUsers.toLocaleString()} change={d.userChange} icon={<Users size={22} />} />
            <StatCard label="物流完成率" value={`${d.logisticsRate}%`} icon={<Truck size={22} />} />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="font-bold text-art-accent mb-4 flex items-center gap-2">
                <Activity className="text-gold-500" /> 用户活跃度趋势
              </h3>
              <div className="h-72">
                <ResponsiveContainer>
                  <AreaChart data={d.userActivity}>
                    <defs>
                      <linearGradient id="active" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#eab308" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#eab308" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="new" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ca9604" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#ca9604" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="day" stroke="#9ca3af" fontSize={12} />
                    <YAxis stroke="#9ca3af" fontSize={12} />
                    <Tooltip />
                    <Legend />
                    <Area type="monotone" dataKey="active" name="活跃用户" stroke="#eab308" fill="url(#active)" strokeWidth={2} />
                    <Area type="monotone" dataKey="new" name="新增用户" stroke="#ca9604" fill="url(#new)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-bold text-art-accent mb-4 flex items-center gap-2">
                <PieChart className="text-gold-500" /> 各品类热度分布
              </h3>
              <div className="h-72">
                <ResponsiveContainer>
                  <RePie>
                    <Pie data={d.categoryHeat} dataKey="volume" nameKey="category" cx="50%" cy="50%" outerRadius={90} label={(e: any) => `${e.name} ${e.value}`}>
                      {d.categoryHeat.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                  </RePie>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-6 md:col-span-2">
              <h3 className="font-bold text-art-accent mb-4 flex items-center gap-2">
                <BarChart3 className="text-gold-500" /> 各品类成交额排行
              </h3>
              <div className="h-72">
                <ResponsiveContainer>
                  <BarChart data={d.categoryHeat}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="category" stroke="#9ca3af" fontSize={11} />
                    <YAxis stroke="#9ca3af" fontSize={12} tickFormatter={(v: any) => formatPriceShort(v).replace('¥', '')} />
                    <Tooltip formatter={(v: any) => formatPriceShort(v as number)} />
                    <Bar dataKey="revenue" name="成交额" fill="#eab308" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="font-bold text-art-accent mb-4 flex items-center gap-2">
                <Truck className="text-gold-500" /> 物流状态统计
              </h3>
              <div className="space-y-3">
                {d.logisticsStats.map(s => (
                  <div key={s.status}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">{s.status}</span>
                      <span className="font-semibold text-art-accent">{s.count} 单</span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-gold-400 to-gold-600 rounded-full"
                        style={{ width: `${(s.count / d.logisticsStats.reduce((a, b) => a + b.count, 0)) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-bold text-art-accent mb-4 flex items-center gap-2">
                <Shield className="text-gold-500" /> 保险理赔概览
                <span className="ml-auto text-sm font-normal text-red-500 flex items-center gap-1">
                  <AlertCircle size={14} /> 赔付率 {d.insuranceRate}%
                </span>
              </h3>
              <div className="space-y-3">
                {d.insuranceStats.map(s => (
                  <div key={s.type} className="flex items-center justify-between p-3 rounded-xl bg-gray-50">
                    <span className="text-gray-700 font-medium">{s.type}</span>
                    <div className="text-right">
                      <p className="font-semibold text-art-accent">{s.count} 单</p>
                      <p className="text-xs text-gold-600">{formatPriceShort(s.amount)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {tab === 'prediction' && (
        <div className="space-y-6">
          <Card className="p-6 md:p-8 bg-gradient-to-br from-art-accent to-black text-white relative overflow-hidden">
            <div className="absolute -top-20 -right-20 w-80 h-80 bg-gold-400 rounded-full blur-3xl opacity-15" />
            <div className="relative flex flex-wrap items-start justify-between gap-4 mb-6">
              <div>
                <Badge variant="gold" className="mb-3">
                  <Sparkles size={12} className="mr-1" /> AI 智能预测
                </Badge>
                <h2 className="text-2xl md:text-3xl font-bold">{p.quarter} 市场趋势预测</h2>
                <p className="text-gray-300 mt-2 text-sm max-w-xl">基于历史成交数据、宏观经济指标与市场情绪分析，为您提供下季度投资决策建议</p>
              </div>
            </div>
            <div className="relative grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {p.macroIndicators.map((m, i) => (
                <div key={i} className="bg-white/5 backdrop-blur rounded-xl p-4 border border-white/10">
                  <p className="text-xs text-gray-400 mb-1">{m.name}</p>
                  <p className="text-2xl font-bold">{m.value}</p>
                  <p className={cn(
                    'text-xs mt-1 flex items-center gap-1',
                    m.trend === 'up' ? 'text-green-400' : m.trend === 'down' ? 'text-red-400' : 'text-gray-400'
                  )}>
                    {m.trend === 'up' ? <ArrowUpRight size={12} /> : m.trend === 'down' ? <ArrowDownRight size={12} /> : '—'}
                    {m.trend === 'up' ? '上升趋势' : m.trend === 'down' ? '下降趋势' : '保持稳定'}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="font-bold text-art-accent mb-4 flex items-center gap-2">
                <TrendingUp className="text-gold-500" /> 热门收藏品类预测
              </h3>
              <div className="h-72">
                <ResponsiveContainer>
                  <BarChart data={p.hotCategories} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis type="number" stroke="#9ca3af" fontSize={12} />
                    <YAxis dataKey="category" type="category" stroke="#9ca3af" fontSize={12} width={90} />
                    <Tooltip />
                    <Bar dataKey="score" name="热度指数" fill="#eab308" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 space-y-2">
                {p.hotCategories.map(c => (
                  <div key={c.category} className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">{c.category}</span>
                    <span className={cn(
                      'font-medium flex items-center gap-1',
                      c.growth >= 10 ? 'text-green-600' : c.growth >= 5 ? 'text-gold-600' : 'text-gray-500'
                    )}>
                      <ArrowUpRight size={12} /> 预计涨幅 {c.growth}%
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-bold text-art-accent mb-4 flex items-center gap-2">
                <BarChart3 className="text-gold-500" /> 策略雷达分析
              </h3>
              <div className="h-72">
                <ResponsiveContainer>
                  <RadarChart data={[
                    { subject: '当代艺术', A: 95, fullMark: 100 },
                    { subject: '瓷器精品', A: 88, fullMark: 100 },
                    { subject: '近现代书画', A: 82, fullMark: 100 },
                    { subject: '玉器珠宝', A: 76, fullMark: 100 },
                    { subject: '古籍善本', A: 68, fullMark: 100 },
                    { subject: '古典家具', A: 72, fullMark: 100 },
                  ]}>
                    <PolarGrid stroke="#e5e7eb" />
                    <PolarAngleAxis dataKey="subject" stroke="#6b7280" fontSize={12} />
                    <PolarRadiusAxis stroke="#d1d5db" fontSize={10} />
                    <Radar name="热度指数" dataKey="A" stroke="#eab308" fill="#eab308" fillOpacity={0.4} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="font-bold text-art-accent mb-4 flex items-center gap-2">
                <Sparkles className="text-gold-500" /> AI 策略建议
              </h3>
              <div className="space-y-3">
                {p.strategySuggestions.map((s, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-gold-50/50 border border-gold-100">
                    <div className="w-7 h-7 rounded-full bg-gold-500 text-white flex items-center justify-center text-sm font-bold shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    <p className="text-sm text-gray-700 leading-relaxed">{s}</p>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-bold text-art-accent mb-4 flex items-center gap-2">
                <Users className="text-gold-500" /> 推广重点建议
              </h3>
              <div className="space-y-3">
                {p.promotionFocus.map((s, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-blue-50/50 border border-blue-100">
                    <div className="w-7 h-7 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-bold shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    <p className="text-sm text-gray-700 leading-relaxed">{s}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {tab === 'report' && (
        <div className="space-y-6">
          <Card className="p-6 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-bold text-art-accent">{r.month} 月度运营报表</h2>
                <p className="text-gray-500 text-sm mt-1">涵盖平台整体运营数据与关键指标</p>
              </div>
              <Button onClick={handleExport}>
                <Download size={16} className="mr-2" /> 导出CSV
              </Button>
            </div>

            <div className="grid md:grid-cols-4 gap-4 mb-8">
              <div className="p-4 rounded-xl bg-gold-50 text-center">
                <p className="text-sm text-gold-600 mb-1">成交总额</p>
                <p className="text-2xl font-bold text-gold-700">
                  {formatPriceShort(r.categoryStats.reduce((a, b) => a + b.revenue, 0))}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-blue-50 text-center">
                <p className="text-sm text-blue-600 mb-1">用户增长</p>
                <p className="text-2xl font-bold text-blue-700">+{r.userGrowth.new}</p>
                <p className="text-xs text-blue-500">总用户 {r.userGrowth.total.toLocaleString()}</p>
              </div>
              <div className="p-4 rounded-xl bg-green-50 text-center">
                <p className="text-sm text-green-600 mb-1">用户满意度</p>
                <p className="text-2xl font-bold text-green-700">{r.satisfaction} / 5.0</p>
              </div>
              <div className="p-4 rounded-xl bg-purple-50 text-center">
                <p className="text-sm text-purple-600 mb-1">物流时效达标率</p>
                <p className="text-2xl font-bold text-purple-700">{r.logisticsTimeliness}%</p>
              </div>
            </div>

            <h3 className="font-bold text-art-accent mb-4">各品类拍卖明细</h3>
            <Card className="overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-left text-gray-500">
                  <tr>
                    <th className="px-6 py-3">品类</th>
                    <th className="px-6 py-3 text-right">成交量</th>
                    <th className="px-6 py-3 text-right">成交额</th>
                    <th className="px-6 py-3 text-right">均价</th>
                  </tr>
                </thead>
                <tbody>
                  {r.categoryStats.map(s => (
                    <tr key={s.category} className="border-t border-gray-50 hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <Badge variant="gold">{s.category}</Badge>
                      </td>
                      <td className="px-6 py-4 text-right font-semibold text-gray-800">{s.volume}</td>
                      <td className="px-6 py-4 text-right font-semibold text-gold-600">{formatPriceShort(s.revenue)}</td>
                      <td className="px-6 py-4 text-right text-gray-600">{formatPriceShort(s.avgPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>

            <div className="grid md:grid-cols-2 gap-6 mt-8">
              <Card className="p-6">
                <h3 className="font-bold text-art-accent mb-4">品类成交额占比</h3>
                <div className="h-64">
                  <ResponsiveContainer>
                    <RePie>
                      <Pie data={r.categoryStats} dataKey="revenue" nameKey="category" cx="50%" cy="50%" outerRadius={80} label>
                        {r.categoryStats.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip formatter={(v: any) => formatPriceShort(v as number)} />
                    </RePie>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="font-bold text-art-accent mb-4">保险理赔明细</h3>
                <div className="space-y-3">
                  {[
                    ['保单总数', r.insuranceDetails.total, 'gray'],
                    ['已完成理赔', r.insuranceDetails.paid, 'green'],
                    ['待处理理赔', r.insuranceDetails.pending, 'warning'],
                    ['理赔总金额', formatPriceShort(r.insuranceDetails.amount), 'gold'],
                  ].map(([label, val, variant]: any) => (
                    <div key={label} className="flex items-center justify-between p-4 rounded-xl bg-gray-50">
                      <span className="text-gray-600">{label}</span>
                      <Badge variant={variant as any} className="text-base px-3 py-1">{val}</Badge>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
