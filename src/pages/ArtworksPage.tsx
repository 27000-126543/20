import { useState } from 'react'
import { Search } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { ArtworkCard } from '@/components/ArtworkCard'
import { Input, Select } from '@/components/ui/Input'
import { categories, eras } from '@/data/mockData'

export default function ArtworksPage() {
  const { artworks } = useAppStore()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [era, setEra] = useState('')
  const [sortBy, setSortBy] = useState('latest')

  const filtered = [...artworks].filter(a => {
    if (category && a.category !== category) return false
    if (era && a.era !== era) return false
    if (search) {
      const s = search.toLowerCase()
      if (!a.title.toLowerCase().includes(s) &&
          !a.author.toLowerCase().includes(s) &&
          !a.category.toLowerCase().includes(s)) return false
    }
    return true
  }).sort((a, b) => {
    if (sortBy === 'price-high') return b.estimatedValueMax - a.estimatedValueMax
    if (sortBy === 'price-low') return a.estimatedValueMin - b.estimatedValueMin
    if (sortBy === 'auth') return b.authenticityScore - a.authenticityScore
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-art-accent mb-2">艺术品市场</h1>
        <p className="text-gray-500">探索万千艺术珍品，发现您的心仪藏品</p>
      </div>

      <div className="flex flex-wrap gap-3 mb-8">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <Input
            placeholder="搜索艺术品名称、作者、品类..."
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
          className="w-36"
        />
        <Select
          value={era}
          onChange={e => setEra(e.target.value)}
          options={eras.map(e => ({ value: e, label: e }))}
          placeholder="全部年代"
          className="w-32"
        />
        <Select
          value={sortBy}
          onChange={e => setSortBy(e.target.value)}
          options={[
            { value: 'latest', label: '最新上架' },
            { value: 'price-high', label: '价格从高到低' },
            { value: 'price-low', label: '价格从低到高' },
            { value: 'auth', label: '鉴定评分' },
          ]}
          className="w-40"
        />
      </div>

      <p className="text-sm text-gray-500 mb-4">共找到 <span className="font-semibold text-art-accent">{filtered.length}</span> 件艺术品</p>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filtered.map(art => (
          <ArtworkCard key={art.id} artwork={art} />
        ))}
      </div>
    </div>
  )
}
