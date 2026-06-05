import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Package, TrendingUp, PieChart, Calendar, BarChart3,
  FileBarChart, Download, Filter, Grid3X3, List, ArrowUpRight, ArrowDownRight,
  Sparkles, Edit3, Trash2, Eye
} from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Progress } from '@/components/ui/Progress'
import { Modal } from '@/components/ui/Modal'
import { formatPriceShort, cn, formatDate } from '@/lib/utils'
import { mockCollectionReport } from '@/data/mockData'
import { showToast } from '@/components/ui/Toast'
import {
  PieChart as RePie, Pie, Cell, ResponsiveContainer, Tooltip,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Legend, BarChart, Bar
} from 'recharts'
import type { CollectionItem } from '@/types'

const COLORS = ['#eab308', '#ca9604', '#a17403', '#7a5604', '#64460a', '#563b0f']

export default function CollectionPage() {
  const navigate = useNavigate()
  const { collections, currentUser } = useAppStore()
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [tab, setTab] = useState<'items' | 'report'>('items')
  const [filterCategory, setFilterCategory] = useState('')
  const [selectedItem, setSelectedItem] = useState<CollectionItem | null>(null)

  const report = mockCollectionReport
  const categories = [...new Set(collections.map(c => c.artwork.category))]

  const filtered = collections.filter(c => !filterCategory || c.artwork.category === filterCategory)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-art-accent mb-2">我的收藏库</h1>
          <p className="text-gray-500">管理您的艺术藏品，追踪市场价值动态</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" onClick={() => navigate('/upload')}>
            <Sparkles size={16} className="mr-2" /> 新增藏品
          </Button>
          <Button onClick={() => setTab('report')}>
            <FileBarChart size={16} className="mr-2" /> 收藏分析报告
          </Button>
        </div>
      </div>

      <div className="grid md:grid-cols-4 gap-4 mb-8">
        <Card className="p-5">
          <p className="text-sm text-gray-500 mb-1">藏品总数</p>
          <p className="text-3xl font-bold text-art-accent">{collections.length}</p>
          <p className="text-xs text-gray-400 mt-1">{currentUser?.memberLevel}会员</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-gray-500 mb-1">当前总估值</p>
          <p className="text-3xl font-bold text-gold-600">{formatPriceShort(report.totalValue)}</p>
          <p className="text-xs text-green-600 mt-1">↑ 本月 +8.5%</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-gray-500 mb-1">累计收益</p>
          <p className="text-3xl font-bold text-green-600">{formatPriceShort(report.totalProfit)}</p>
          <p className="text-xs text-green-600 mt-1">收益率 {report.profitRate}%</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-gray-500 mb-1">投入成本</p>
          <p className="text-3xl font-bold text-blue-600">{formatPriceShort(report.totalCost)}</p>
          <p className="text-xs text-gray-400 mt-1">平均持有 387 天</p>
        </Card>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex gap-1 p-1 bg-gray-100 rounded-xl">
          <button onClick={() => setTab('items')} className={cn(
            'px-4 py-2 rounded-lg font-medium transition-all text-sm',
            tab === 'items' ? 'bg-white shadow text-art-accent' : 'text-gray-500'
          )}>
            <Package size={14} className="inline mr-1" /> 藏品列表
          </button>
          <button onClick={() => setTab('report')} className={cn(
            'px-4 py-2 rounded-lg font-medium transition-all text-sm',
            tab === 'report' ? 'bg-white shadow text-art-accent' : 'text-gray-500'
          )}>
            <BarChart3 size={14} className="inline mr-1" /> 分析报告
          </button>
        </div>

        {tab === 'items' && (
          <div className="flex items-center gap-3">
            <select
              value={filterCategory}
              onChange={e => setFilterCategory(e.target.value)}
              className="px-3 py-2 rounded-lg border border-gray-200 text-sm outline-none focus:border-gold-500"
            >
              <option value="">全部分类</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <div className="flex p-1 bg-gray-100 rounded-lg">
              <button onClick={() => setView('grid')} className={cn(
                'p-2 rounded-md transition-all',
                view === 'grid' ? 'bg-white shadow' : ''
              )}><Grid3X3 size={16} /></button>
              <button onClick={() => setView('list')} className={cn(
                'p-2 rounded-md transition-all',
                view === 'list' ? 'bg-white shadow' : ''
              )}><List size={16} /></button>
            </div>
          </div>
        )}
      </div>

      {tab === 'items' && (
        view === 'grid' ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map(c => (
              <Card key={c.id} onClick={() => navigate(`/artworks/${c.artwork.id}`)} className="overflow-hidden cursor-pointer group">
                <div className="relative aspect-square overflow-hidden">
                  <img src={c.artwork.images[0]} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute top-3 right-3">
                    <Badge variant={c.valueChangePercent >= 0 ? 'success' : 'danger'}>
                      {c.valueChangePercent >= 0 ? '↑' : '↓'} {Math.abs(c.valueChangePercent)}%
                    </Badge>
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-gold-600">{c.artwork.category}</span>
                    <span className="text-xs text-gray-400">购入 {formatDate(c.purchaseDate).slice(5)}</span>
                  </div>
                  <h3 className="font-bold text-art-accent mb-0.5 line-clamp-1">{c.artwork.title}</h3>
                  <p className="text-sm text-gray-500 mb-3">{c.artwork.author}</p>
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-xs text-gray-400">当前估值</p>
                      <p className="text-gold-600 font-bold">{formatPriceShort(c.currentValue)}</p>
                    </div>
                    <p className="text-xs text-gray-400">购入 {formatPriceShort(c.purchasePrice)}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 text-left text-sm text-gray-500">
                <tr>
                  <th className="px-6 py-4">艺术品</th>
                  <th className="px-6 py-4">分类</th>
                  <th className="px-6 py-4">购入价</th>
                  <th className="px-6 py-4">当前估值</th>
                  <th className="px-6 py-4">涨跌幅</th>
                  <th className="px-6 py-4">购入日期</th>
                  <th className="px-6 py-4 text-right">操作</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c.id} className="border-t border-gray-50 hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={c.artwork.images[0]} alt="" className="w-12 h-12 rounded-lg object-cover" />
                        <div>
                          <p className="font-medium text-gray-800">{c.artwork.title}</p>
                          <p className="text-xs text-gray-500">{c.artwork.author} · {c.artwork.era}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4"><Badge variant="gold">{c.artwork.category}</Badge></td>
                    <td className="px-6 py-4 text-gray-600">{formatPriceShort(c.purchasePrice)}</td>
                    <td className="px-6 py-4 font-semibold text-gold-600">{formatPriceShort(c.currentValue)}</td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        'font-medium flex items-center gap-1',
                        c.valueChangePercent >= 0 ? 'text-green-600' : 'text-red-600'
                      )}>
                        {c.valueChangePercent >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                        {Math.abs(c.valueChangePercent)}%
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">{formatDate(c.purchaseDate)}</td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => navigate(`/artworks/${c.artwork.id}`)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"><Eye size={16} /></button>
                        <button onClick={() => showToast('编辑功能开发中', 'info')} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"><Edit3 size={16} /></button>
                        <button onClick={() => showToast('已送拍', 'success')} className="p-1.5 rounded-lg hover:bg-gold-50 text-gold-600"><TrendingUp size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )
      )}

      {tab === 'report' && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="font-bold text-art-accent mb-4 flex items-center gap-2">
                <PieChart size={18} className="text-gold-500" /> 品类价值分布
              </h3>
              <div className="h-64">
                <ResponsiveContainer>
                  <RePie>
                    <Pie data={report.categoryDistribution} dataKey="value" nameKey="category" cx="50%" cy="50%" outerRadius={80} label>
                      {report.categoryDistribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v: any) => formatPriceShort(v as number)} />
                  </RePie>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {report.categoryDistribution.map((c, i) => (
                  <div key={c.category} className="flex items-center gap-2 text-sm">
                    <span className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                    <span className="text-gray-600">{c.category}</span>
                    <span className="text-gray-400 ml-auto">{c.count}件</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-bold text-art-accent mb-4 flex items-center gap-2">
                <TrendingUp size={18} className="text-gold-500" /> 半年估值走势
              </h3>
              <div className="h-64">
                <ResponsiveContainer>
                  <LineChart data={report.monthlyValueHistory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="month" stroke="#9ca3af" fontSize={12} />
                    <YAxis stroke="#9ca3af" fontSize={12} tickFormatter={(v) => formatPriceShort(v).replace('¥', '')} />
                    <Tooltip formatter={(v: any) => formatPriceShort(v as number)} />
                    <Line type="monotone" dataKey="value" stroke="#eab308" strokeWidth={3} dot={{ fill: '#eab308', r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-6 md:col-span-2">
              <h3 className="font-bold text-art-accent mb-4 flex items-center gap-2">
                <BarChart3 size={18} className="text-gold-500" /> 各年代分布
              </h3>
              <div className="h-64">
                <ResponsiveContainer>
                  <BarChart data={report.eraDistribution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="era" stroke="#9ca3af" fontSize={12} />
                    <YAxis stroke="#9ca3af" fontSize={12} tickFormatter={(v) => formatPriceShort(v).replace('¥', '')} />
                    <Tooltip formatter={(v: any) => formatPriceShort(v as number)} />
                    <Legend />
                    <Bar dataKey="value" name="估值" fill="#eab308" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="count" name="件数" fill="#ca9604" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          <Card className="p-6">
            <h3 className="font-bold text-art-accent mb-4 flex items-center gap-2">
              <Sparkles size={18} className="text-gold-500" /> 明星藏品 TOP 3
            </h3>
            <div className="grid md:grid-cols-3 gap-4">
              {report.topPerformers.map((c, i) => (
                <div key={c.id} className="flex gap-3 p-4 rounded-xl border border-gold-100 bg-gradient-to-br from-gold-50/50 to-white">
                  <div className="relative">
                    <img src={c.artwork.images[0]} alt="" className="w-20 h-20 rounded-lg object-cover" />
                    <span className="absolute -top-2 -left-2 w-6 h-6 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 text-white text-xs flex items-center justify-center font-bold shadow">
                      {i + 1}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-art-accent line-clamp-1">{c.artwork.title}</p>
                    <p className="text-xs text-gray-500">{c.artwork.author}</p>
                    <p className="text-gold-600 font-bold mt-1">{formatPriceShort(c.currentValue)}</p>
                    <p className="text-xs text-green-600 flex items-center gap-1 mt-0.5">
                      <ArrowUpRight size={12} /> 涨幅 {c.valueChangePercent}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <div className="flex justify-end gap-3">
            <Button variant="secondary">
              <Download size={16} className="mr-2" /> 导出PDF报告
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
