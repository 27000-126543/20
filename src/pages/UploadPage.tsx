import { useState, useRef } from 'react'
import { Upload as UploadIcon, Sparkles, Camera, ImagePlus, ShieldCheck, Loader2, Users, TrendingUp, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '@/store/useAppStore'
import { Button } from '@/components/ui/Button'
import { Input, Textarea, Select } from '@/components/ui/Input'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Progress } from '@/components/ui/Progress'
import { categories, eras } from '@/data/mockData'
import { showToast } from '@/components/ui/Toast'
import { formatPriceShort, randomInRange, fileToDataUrl, authenticateArtwork } from '@/lib/utils'
import type { Artwork } from '@/types'

export default function UploadPage() {
  const navigate = useNavigate()
  const { addArtwork, currentUser, addCollectionCount } = useAppStore()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [step, setStep] = useState<'form' | 'analyzing' | 'result'>('form')
  const [form, setForm] = useState({
    title: '', author: '', era: '', category: '',
    dimensions: '', material: '', description: '',
    condition: '完美', provenance: '传承有序',
  })
  const [images, setImages] = useState<string[]>([])
  const [result, setResult] = useState<Artwork | null>(null)
  const [progress, setProgress] = useState(0)

  const triggerFileInput = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return
    if (images.length + files.length > 4) {
      showToast('最多上传4张图片', 'warning')
      return
    }
    try {
      const urls = await Promise.all(files.slice(0, 4 - images.length).map(f => fileToDataUrl(f)))
      setImages(prev => [...prev, ...urls])
      showToast(`成功上传 ${urls.length} 张图片`, 'success')
    } catch {
      showToast('图片上传失败', 'error')
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const removeImage = (idx: number) => {
    setImages(images.filter((_, i) => i !== idx))
  }

  const handleAnalyze = async () => {
    if (!form.title || !form.author || !form.era || !form.category) {
      showToast('请填写完整基本信息', 'warning'); return
    }
    if (images.length === 0) {
      showToast('请至少上传一张作品图片', 'warning'); return
    }
    setStep('analyzing')
    setProgress(0)
    const progTimer = setInterval(() => {
      setProgress(p => p >= 90 ? p : p + 3)
    }, 100)
    try {
      const auth = await authenticateArtwork(images[0], {
        title: form.title,
        author: form.author,
        era: form.era,
        category: form.category,
      })
      clearInterval(progTimer)
      setProgress(100)
      const artwork: Artwork = {
        id: '', title: form.title, author: form.author, era: form.era,
        category: form.category, description: form.description || '用户上传的艺术品',
        images, dimensions: form.dimensions || `${randomInRange(30, 150)} × ${randomInRange(30, 100)} cm`,
        material: form.material || '纸本设色', condition: form.condition,
        provenance: form.provenance, authenticityScore: auth.score,
        authenticityResult: auth.result,
        estimatedValueMin: auth.minValue, estimatedValueMax: auth.maxValue,
        ownerId: currentUser?.id || 'u1', ownerName: currentUser?.username || '收藏家老王',
        createdAt: new Date().toISOString(), isAuctioning: false,
        recommendedBuyers: Array.from({ length: 3 }, (_, i) => ({
          id: `b${i}`,
          name: ['雅集轩主人', '墨韵阁', '藏珍楼', '静心斋', '博古堂'][i],
          avatar: `https://i.pravatar.cc/100?img=${30 + i}`,
          matchScore: randomInRange(75, 98),
          interestCategories: [form.category, categories[(categories.indexOf(form.category) + 2) % categories.length]],
          budget: `¥${randomInRange(100, 5000)}万+`,
          pastPurchases: randomInRange(10, 150),
        })),
      }
      setTimeout(() => {
        setResult(artwork)
        setStep('result')
      }, 300)
    } catch (err) {
      clearInterval(progTimer)
      showToast('AI鉴定失败，请重试', 'error')
      setStep('form')
    }
  }

  const handleSave = (toAuction: boolean) => {
    if (result) {
      addArtwork(result)
      addCollectionCount(1)
      showToast('艺术品已保存到收藏库', 'success')
      navigate(toAuction ? '/auctions' : '/collection')
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-art-accent mb-2">上传艺术品 · AI鉴定估值</h1>
        <p className="text-gray-500">上传艺术品照片与信息，系统自动进行真伪鉴定、估值并推荐潜在买家</p>
      </div>

      <div className="flex items-center justify-between mb-8">
        {[
          { s: 'form', label: '填写信息', icon: <ImagePlus size={18} /> },
          { s: 'analyzing', label: 'AI分析', icon: <Sparkles size={18} /> },
          { s: 'result', label: '鉴定结果', icon: <ShieldCheck size={18} /> },
        ].map((t, i) => (
          <div key={t.s} className="flex items-center flex-1">
            <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${
              step === t.s ? 'bg-gradient-to-r from-gold-500 to-gold-600 text-white' :
              (t.s === 'form' || (t.s === 'analyzing' && step !== 'form') || step === 'result')
                ? 'bg-gold-50 text-gold-700' : 'bg-gray-100 text-gray-400'
            }`}>
              <span className="w-6 h-6 rounded-full bg-white/30 flex items-center justify-center text-sm font-bold">{i + 1}</span>
              {t.icon}
              <span className="font-medium text-sm">{t.label}</span>
            </div>
            {i < 2 && <div className={`flex-1 h-0.5 mx-2 ${step !== 'form' && t.s === 'form' ? 'bg-gold-400' : step === 'result' ? 'bg-gold-400' : 'bg-gray-200'}`} />}
          </div>
        ))}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileChange}
        className="hidden"
      />

      {step === 'form' && (
        <Card className="p-6 md:p-8">
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              上传作品照片 <span className="text-red-500">*</span>
              <span className="ml-2 text-gray-400 font-normal">建议上传正面、细节、落款多张（最多4张）</span>
            </label>
            <div className="grid grid-cols-4 gap-3">
              {[0, 1, 2, 3].map(i => (
                images[i] ? (
                  <div key={i} className="relative aspect-square rounded-xl overflow-hidden border-2 border-gold-200">
                    <img src={images[i]} alt="" className="w-full h-full object-cover" />
                    <button
                      onClick={() => removeImage(i)}
                      className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/60 text-white text-xs flex items-center justify-center"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <button
                    key={i}
                    onClick={triggerFileInput}
                    className="aspect-square rounded-xl border-2 border-dashed border-gray-300 hover:border-gold-400 bg-gray-50 hover:bg-gold-50/50 flex flex-col items-center justify-center gap-2 text-gray-400 hover:text-gold-500 transition-all"
                  >
                    <Camera size={28} />
                    <span className="text-xs">点击上传</span>
                  </button>
                )
              ))}
            </div>
            {images.length > 0 && (
              <p className="text-xs text-gray-400 mt-2">已上传 {images.length}/4 张图片</p>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <Input label="作品名称" required placeholder="例如：山水长卷图" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            <Input label="作者" required placeholder="例如：齐白石" value={form.author} onChange={e => setForm({ ...form, author: e.target.value })} />
            <Select label="创作年代" required value={form.era} onChange={e => setForm({ ...form, era: e.target.value })} options={eras.map(e => ({ value: e, label: e }))} placeholder="请选择年代" />
            <Select label="艺术品类" required value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} options={categories.map(c => ({ value: c, label: c }))} placeholder="请选择品类" />
            <Input label="作品尺寸" placeholder="例如：68 × 45 cm" value={form.dimensions} onChange={e => setForm({ ...form, dimensions: e.target.value })} />
            <Input label="材质工艺" placeholder="例如：纸本设色、青花瓷" value={form.material} onChange={e => setForm({ ...form, material: e.target.value })} />
            <Select label="品相等级" value={form.condition} onChange={e => setForm({ ...form, condition: e.target.value })} options={['完美', '优秀', '良好', '轻微瑕疵'].map(c => ({ value: c, label: c }))} />
            <Select label="作品来源" value={form.provenance} onChange={e => setForm({ ...form, provenance: e.target.value })} options={['知名藏家私藏', '拍卖行旧藏', '博物馆回流', '传承有序', '海外回流'].map(c => ({ value: c, label: c }))} />
          </div>
          <Textarea label="作品描述" placeholder="请详细描述作品的背景、故事、保存状况等信息，有助于更精准的鉴定" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={4} className="mb-6" />
          <Button size="lg" className="w-full" onClick={handleAnalyze}>
            <Sparkles size={18} className="mr-2" />
            开始AI智能鉴定与估值
          </Button>
        </Card>
      )}

      {step === 'analyzing' && (
        <Card className="p-10 md:p-16 text-center">
          <div className="relative w-24 h-24 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-gold-200" />
            <div className="absolute inset-0 rounded-full border-4 border-gold-500 border-t-transparent animate-spin" />
            <Sparkles className="absolute inset-0 m-auto text-gold-500" size={32} />
          </div>
          <h2 className="text-2xl font-bold text-art-accent mb-2">AI智能分析中</h2>
          <p className="text-gray-500 mb-6">正在比对千万级图像数据库，请稍候...</p>
          <div className="max-w-md mx-auto">
            <Progress value={progress} className="mb-2" />
            <p className="text-sm text-gray-500">分析进度 {progress}%</p>
          </div>
          <div className="grid md:grid-cols-3 gap-3 mt-10 text-left max-w-2xl mx-auto">
            {[
              { t: '图像特征提取', ok: progress > 30 },
              { t: '历史数据比对', ok: progress > 60 },
              { t: '真伪估值计算', ok: progress > 90 },
            ].map((s, i) => (
              <div key={i} className={`p-3 rounded-xl flex items-center gap-2 ${s.ok ? 'bg-green-50 text-green-700' : 'bg-gray-50 text-gray-400'}`}>
                {s.ok ? <ShieldCheck size={16} /> : <Loader2 size={16} className="animate-spin" />}
                <span className="text-sm font-medium">{s.t}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {step === 'result' && result && (
        <div className="space-y-6">
          <Card className="p-6 md:p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-art-accent">鉴定结果报告</h2>
                <p className="text-gray-500 text-sm mt-1">报告编号：ART-{Date.now().toString().slice(-8)}</p>
              </div>
              <Badge variant={result.authenticityResult === '真品' ? 'success' : result.authenticityResult === '存疑' ? 'warning' : 'danger'} className="text-base px-4 py-1.5">
                <ShieldCheck size={14} className="mr-1" />
                {result.authenticityResult} · 置信度 {result.authenticityScore}%
              </Badge>
            </div>
            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <div className="p-5 bg-gold-50 rounded-xl text-center">
                <p className="text-sm text-gold-600 mb-1">AI估值区间</p>
                <p className="text-2xl font-bold text-gold-700">
                  {formatPriceShort(result.estimatedValueMin)} - {formatPriceShort(result.estimatedValueMax)}
                </p>
              </div>
              <div className="p-5 bg-green-50 rounded-xl text-center">
                <p className="text-sm text-green-600 mb-1">真伪鉴定</p>
                <p className="text-2xl font-bold text-green-700">{result.authenticityResult}</p>
              </div>
              <div className="p-5 bg-blue-50 rounded-xl text-center">
                <p className="text-sm text-blue-600 mb-1">图像匹配度</p>
                <p className="text-2xl font-bold text-blue-700">{result.authenticityScore}%</p>
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-3 text-sm">
              {[
                ['作品名称', result.title],
                ['作者', result.author],
                ['年代', result.era],
                ['品类', result.category],
                ['材质', result.material],
                ['尺寸', result.dimensions],
                ['品相', result.condition],
                ['来源', result.provenance],
              ].map(([k, v]) => (
                <div key={k} className="flex py-2 border-b border-gray-50">
                  <span className="text-gray-500 w-28">{k}</span>
                  <span className="text-gray-800 font-medium">{v}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6 md:p-8">
            <h3 className="text-xl font-bold text-art-accent mb-4 flex items-center gap-2">
              <Users className="text-gold-500" />
              智能推荐潜在买家
            </h3>
            <p className="text-sm text-gray-500 mb-4">系统根据买家偏好、购买力、历史成交记录为您匹配</p>
            <div className="space-y-3">
              {result.recommendedBuyers.map((b, i) => (
                <div key={i} className="flex items-center gap-4 p-4 border border-gray-100 rounded-xl hover:bg-gold-50/30 hover:border-gold-200 transition-all">
                  <img src={b.avatar} alt="" className="w-12 h-12 rounded-full" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-gray-800">{b.name}</p>
                      <Badge variant="gold">匹配度 {b.matchScore}%</Badge>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">感兴趣：{b.interestCategories.join('、')}</p>
                    <div className="flex gap-4 mt-1 text-xs text-gray-500">
                      <span>预算：{b.budget}</span>
                      <span>历史成交：{b.pastPurchases} 件</span>
                    </div>
                  </div>
                  <Button size="sm" variant="secondary">
                    <TrendingUp size={14} className="mr-1" /> 推送
                  </Button>
                </div>
              ))}
            </div>
          </Card>

          <div className="flex gap-3">
            <Button className="flex-1" size="lg" onClick={() => handleSave(false)}>
              <ShieldCheck size={18} className="mr-2" /> 保存到收藏库
            </Button>
            <Button variant="secondary" className="flex-1" size="lg" onClick={() => handleSave(true)}>
              <UploadIcon size={18} className="mr-2" /> 立即送拍
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
