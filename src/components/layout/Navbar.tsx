import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import {
  Palette, Gavel, Package, User, Bell, Search, Crown,
  Menu, X, ChevronDown, LayoutDashboard, Building2, Sparkles
} from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { Badge } from '@/components/ui/Badge'
import { cn, memberColor } from '@/lib/utils'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'

export function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { currentUser, notifications, logout, markAllNotificationsRead } = useAppStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const [notifyOpen, setNotifyOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [showLogin, setShowLogin] = useState(false)
  const unreadCount = notifications.filter(n => !n.read).length

  const navLinks = [
    { path: '/', label: '首页', icon: <Palette size={18} /> },
    { path: '/auctions', label: '拍卖', icon: <Gavel size={18} /> },
    { path: '/artworks', label: '艺术品', icon: <Package size={18} /> },
    { path: '/exhibitions', label: '展览', icon: <Building2 size={18} /> },
    { path: '/upload', label: '上传鉴宝', icon: <Sparkles size={18} />, highlight: true },
  ]

  return (
    <>
      <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-lg border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-lg shadow-gold-500/30">
                <Palette className="text-white" size={22} />
              </div>
              <div>
                <span className="text-xl font-bold text-art-accent font-serif">ArtVault</span>
                <p className="text-xs text-gray-400 -mt-1">艺术品拍卖与收藏平台</p>
              </div>
            </Link>

            <div className="hidden lg:flex items-center gap-1">
              {navLinks.map(l => {
                const active = location.pathname === l.path || (l.path !== '/' && location.pathname.startsWith(l.path))
                return (
                  <Link
                    key={l.path}
                    to={l.path}
                    className={cn(
                      'flex items-center gap-1.5 px-4 py-2 rounded-lg font-medium transition-all',
                      active
                        ? 'text-gold-600 bg-gold-50'
                        : l.highlight
                        ? 'text-gold-600 bg-gradient-to-r from-gold-50 to-amber-50 hover:from-gold-100 hover:to-amber-100'
                        : 'text-gray-600 hover:text-art-accent hover:bg-gray-50'
                    )}
                  >
                    {l.icon}
                    <span>{l.label}</span>
                  </Link>
                )
              })}
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg border border-gray-100">
                <Search size={16} className="text-gray-400" />
                <input
                  placeholder="搜索艺术品..."
                  className="bg-transparent outline-none text-sm w-40"
                />
              </div>

              <button
                onClick={() => setNotifyOpen(!notifyOpen)}
                className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Bell size={20} className="text-gray-600" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {currentUser ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <img src={currentUser.avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
                    <div className="hidden sm:block text-left">
                      <p className="text-sm font-medium text-gray-800">{currentUser.username}</p>
                      <p className={cn('text-xs flex items-center gap-1', memberColor(currentUser.memberLevel))}>
                        <Crown size={10} />
                        {currentUser.memberLevel}会员
                      </p>
                    </div>
                    <ChevronDown size={14} className="text-gray-400" />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden py-2 z-50">
                      <div className="px-4 py-3 border-b border-gray-50">
                        <div className="flex items-center gap-3">
                          <img src={currentUser.avatar} alt="" className="w-12 h-12 rounded-full" />
                          <div>
                            <p className="font-semibold text-gray-800">{currentUser.username}</p>
                            <Badge variant="gold" className="mt-0.5">
                              <Crown size={10} className="mr-1" />
                              {currentUser.memberLevel}会员
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <div className="py-1">
                        <Link to="/collection" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 text-gray-700">
                          <User size={16} /> 我的收藏库
                        </Link>
                        <Link to="/orders" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 text-gray-700">
                          <Package size={16} /> 我的订单
                        </Link>
                        <Link to="/membership" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 text-gray-700">
                          <Crown size={16} /> 会员中心
                        </Link>
                        {currentUser.memberLevel === '钻石' && (
                          <Link to="/admin" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 text-gray-700">
                            <LayoutDashboard size={16} /> 管理后台
                          </Link>
                        )}
                      </div>
                      <div className="border-t border-gray-50 pt-1">
                        <button
                          onClick={() => { logout(); setUserMenuOpen(false); navigate('/') }}
                          className="w-full text-left px-4 py-2 hover:bg-red-50 text-red-600"
                        >
                          退出登录
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Button onClick={() => setShowLogin(true)} size="sm">登录</Button>
              )}

              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
              >
                {menuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

        {menuOpen && (
          <div className="lg:hidden border-t border-gray-100 px-4 py-3 space-y-1">
            {navLinks.map(l => (
              <Link
                key={l.path}
                to={l.path}
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                {l.icon}
                {l.label}
              </Link>
            ))}
          </div>
        )}
      </nav>

      {notifyOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setNotifyOpen(false)}>
          <div
            className="absolute right-4 top-20 w-96 max-w-[90vw] bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-gray-50">
              <h4 className="font-bold text-gray-800">消息通知</h4>
              {unreadCount > 0 && (
                <button
                  onClick={() => markAllNotificationsRead()}
                  className="text-sm text-gold-600 hover:underline"
                >
                  全部已读
                </button>
              )}
            </div>
            <div className="max-h-[50vh] overflow-y-auto">
              {notifications.length === 0 ? (
                <p className="p-8 text-center text-gray-400">暂无通知</p>
              ) : (
                notifications.map(n => (
                  <div
                    key={n.id}
                    className={cn(
                      'px-4 py-3 border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors',
                      !n.read && 'bg-gold-50/50'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-medium text-gray-800">{n.title}</p>
                        <p className="text-sm text-gray-500 mt-0.5">{n.content}</p>
                        <p className="text-xs text-gray-400 mt-1">
                          {new Date(n.time).toLocaleString('zh-CN')}
                        </p>
                      </div>
                      {!n.read && <span className="w-2 h-2 rounded-full bg-gold-500 mt-2 shrink-0" />}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <Modal open={showLogin} onClose={() => setShowLogin(false)} title="欢迎登录 ArtVault" size="sm">
        <p className="text-gray-500 text-sm mb-4">您已进入演示模式，默认已登录账号：收藏家老王（金卡会员）</p>
        <Button onClick={() => setShowLogin(false)} className="w-full">继续浏览</Button>
      </Modal>
    </>
  )
}
