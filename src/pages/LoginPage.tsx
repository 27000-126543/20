import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Palette, Mail, Lock, User, Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { showToast } from '@/components/ui/Toast'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login, register } = useAppStore()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [showPwd, setShowPwd] = useState(false)
  const [form, setForm] = useState({ username: '', email: '', password: '' })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (mode === 'login') {
      if (login(form.email, form.password)) {
        showToast('登录成功，欢迎回来！', 'success')
        navigate('/')
      } else {
        showToast('账号或密码错误', 'error')
      }
    } else {
      if (!form.username || !form.email || !form.password) {
        showToast('请填写完整信息', 'warning')
        return
      }
      if (register(form.username, form.email, form.password)) {
        showToast('注册成功，已自动登录', 'success')
        navigate('/')
      } else {
        showToast('该邮箱已被注册', 'error')
      }
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-art-accent via-art-dark to-black p-4 relative overflow-hidden">
      <div className="absolute top-20 left-10 w-72 h-72 bg-gold-500 rounded-full blur-3xl opacity-20" />
      <div className="absolute bottom-10 right-20 w-96 h-96 bg-gold-400 rounded-full blur-3xl opacity-15" />

      <Card className="w-full max-w-md p-8 md:p-10 relative z-10">
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center mb-4 shadow-xl shadow-gold-500/30">
            <Palette className="text-white" size={30} />
          </div>
          <h1 className="text-2xl font-bold text-art-accent font-serif">ArtVault</h1>
          <p className="text-sm text-gray-500 mt-1">
            {mode === 'login' ? '欢迎回来，请登录您的账号' : '创建新账号，开启艺术收藏之旅'}
          </p>
        </div>

        <div className="flex gap-1 p-1 bg-gray-100 rounded-xl mb-6">
          <button onClick={() => setMode('login')} className={
            `flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
              mode === 'login' ? 'bg-white shadow text-art-accent' : 'text-gray-500'
            }`
          }>登录</button>
          <button onClick={() => setMode('register')} className={
            `flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
              mode === 'register' ? 'bg-white shadow text-art-accent' : 'text-gray-500'
            }`
          }>注册</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <Input
                placeholder="用户名"
                value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value })}
                className="pl-10"
              />
            </div>
          )}
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <Input
              type="email"
              placeholder="邮箱地址"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              className="pl-10"
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <Input
              type={showPwd ? 'text' : 'password'}
              placeholder="密码"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              className="pl-10 pr-10"
            />
            <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {mode === 'login' && (
            <div className="flex justify-end">
              <button type="button" className="text-sm text-gold-600 hover:underline">忘记密码？</button>
            </div>
          )}

          <Button type="submit" className="w-full" size="lg">
            {mode === 'login' ? '立即登录' : '创建账号'}
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t border-gray-100 text-center">
          <Badge variant="gold" className="mb-3">
            <ShieldCheck size={12} className="mr-1" />
            演示模式
          </Badge>
          <p className="text-xs text-gray-400">
            您已进入演示模式，默认已登录账号：收藏家老王（金卡会员）
          </p>
          <Button variant="secondary" size="sm" className="mt-3" onClick={() => navigate('/')}>
            以游客身份浏览
          </Button>
        </div>
      </Card>
    </div>
  )
}
