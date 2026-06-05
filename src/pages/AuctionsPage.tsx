import { useState } from 'react'
import { Search, Filter } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { AuctionCard } from '@/components/AuctionCard'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Input'
import { categories } from '@/data/mockData'

export default function AuctionsPage() {
  const { auctions } = useAppStore()
  const [tab, setTab] = useState<'all' | 'live' | 'upcoming' | 'ended'>('all')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')

  const filtered = auctions.filter(a => {
    if (tab === 'live' && a.status !== '进行中') return false
    if (tab === 'upcoming' && a.status !== '即将开始') return false
    if (tab === 'ended' && !['已结束', '已成交'].includes(a.status)) return false
    if (category && a.artwork.category !== category) return false
    if (search && !a.artwork.title.includes(search) && !a.artwork.author.includes(search)) return false
    return true
  })

  const tabs = [
    { id: 'all', label: '全部拍卖', count: auctions.length },
    { id: 'live', label: '正在进行', count: auctions.filter(a => a.status === '进行中').length },
    { id: 'upcoming', label: '即将开始', count: auctions.filter(a => a.status === '即将开始').length },
    { id: 'ended', label: '已结束', count: auctions.filter(a => ['已结束', '已成交'].includes(a.status)).length },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-art-accent mb-2">拍卖大厅</h1>
        <p className="text-gray-500">实时竞拍，与全球藏家一较高下</p>
      </div>

      <div className="flex flex-wrap items-center gap-4 mb-8">
        <div className="flex bg-white rounded-xl border border-gray-200 p-1 overflow-x-auto scrollbar-hide">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as any)}
              className={`px-5 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${
                tab === t.id
                  ? 'bg-gradient-to-r from-gold-500 to-gold-600 text-white shadow'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {t.label} <span className="ml-1 text-sm opacity-75">({t.count})</span>
            </button>
          ))}
        </div>
        <div className="flex-1 flex gap-3 min-w-[280px]">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <Input
              placeholder="搜索拍品名称、作者..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select
            value={category}
            onChange={e => setCategory(e.target.value)}
            options={categories.map(c => ({ value: c, label: c }))}
            placeholder="全部分类"
            className="w-40"
          />
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map(auc => (
            <AuctionCard key={auc.id} auction={auc} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <Filter className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">暂无符合条件的拍品</p>
        </div>
      )}
    </div>
  )
}
