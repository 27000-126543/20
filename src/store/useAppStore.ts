import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  User, Artwork, Auction, Contract, Payment, Logistics,
  CollectionItem, Exhibition, Notification, AuthStatus,
  DashboardStats, Prediction, MonthlyReport, CollectionReport
} from '@/types'
import {
  mockUsers, mockArtworks, mockAuctions, mockContracts, mockPayments,
  mockLogistics, mockCollections, mockExhibitions, mockNotifications,
  mockPrediction
} from '@/data/mockData'
import {
  generateId, hashPassword, verifyPassword, calcMemberLevel,
  pickRandom, generateTrackingLocations, exportToCSV
} from '@/lib/utils'

interface AppState {
  authStatus: AuthStatus
  currentUser: User | null
  users: User[]
  artworks: Artwork[]
  auctions: Auction[]
  contracts: Contract[]
  payments: Payment[]
  logistics: Logistics[]
  collections: CollectionItem[]
  exhibitions: Exhibition[]
  notifications: Notification[]
  selectedArtwork: Artwork | null
  selectedAuction: Auction | null
  now: number

  login: (email: string, password: string) => Promise<boolean>
  register: (username: string, email: string, password: string) => Promise<boolean>
  logout: () => void
  tick: () => void

  addArtwork: (artwork: Omit<Artwork, 'id' | 'createdAt'>) => void
  placeBid: (auctionId: string, amount: number) => boolean
  registerExhibition: (exhibitionId: string) => boolean
  checkInExhibition: (ticketCode: string) => boolean
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
  setSelectedArtwork: (artwork: Artwork | null) => void
  setSelectedAuction: (auction: Auction | null) => void
  payOrder: (paymentId: string, method: string) => void
  updateAuctionEndTime: (auctionId: string, newEndTime: string) => void
  updateCurrentUserMember: () => void
  addTradeAmount: (amount: number) => void
  addCollectionCount: (n: number) => void
  advanceLogistics: (logisticsId: string) => void
  getDashboardStats: () => DashboardStats
  getPrediction: () => Prediction
  getMonthlyReport: () => MonthlyReport
  exportMonthlyReportCSV: () => void
  getCollectionReport: () => CollectionReport
}

const AUCTION_CATEGORIES = ['中国书画', '油画', '瓷器', '玉器', '青铜器', '雕塑', '珠宝', '古籍善本', '家具', '钱币邮票']

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      authStatus: 'unauthenticated',
      currentUser: null,
      users: mockUsers,
      artworks: mockArtworks,
      auctions: mockAuctions,
      contracts: mockContracts,
      payments: mockPayments,
      logistics: mockLogistics,
      collections: mockCollections,
      exhibitions: mockExhibitions,
      notifications: mockNotifications,
      selectedArtwork: null,
      selectedAuction: null,
      now: Date.now(),

      login: async (email, password) => {
        const user = get().users.find(u => u.email === email)
        if (!user) return false
        const ok = await verifyPassword(password, user.passwordHash)
        if (ok) {
          set({ currentUser: user, authStatus: 'authenticated' })
          return true
        }
        return false
      },

      register: async (username, email, password) => {
        if (get().users.some(u => u.email === email)) return false
        const passwordHash = await hashPassword(password)
        const newUser: User = {
          id: generateId(),
          username, email, passwordHash,
          avatar: `https://i.pravatar.cc/100?u=${email}`,
          phone: '', realName: '',
          memberLevel: '普通',
          totalTradeAmount: 0,
          collectionCount: 0,
          upgradeProgress: 0,
          nextLevel: '银卡',
          freeAuthCount: 1,
          createdAt: new Date().toISOString()
        }
        set(state => ({ users: [...state.users, newUser], currentUser: newUser, authStatus: 'authenticated' }))
        return true
      },

      logout: () => set({ currentUser: null, authStatus: 'unauthenticated' }),

      tick: () => set({ now: Date.now() }),

      addArtwork: (artwork) => {
        const newArtwork: Artwork = {
          ...artwork,
          id: generateId(),
          createdAt: new Date().toISOString(),
        }
        set(state => ({ artworks: [newArtwork, ...state.artworks] }))
      },

      placeBid: (auctionId, amount) => {
        const state = get()
        const auction = state.auctions.find(a => a.id === auctionId)
        const user = state.currentUser
        if (!auction || !user) return false
        if (amount <= auction.currentPrice) return false
        if (new Date(auction.endTime).getTime() <= Date.now()) return false

        const newBidder = {
          id: user.id,
          name: user.username,
          avatar: user.avatar,
          amount,
          time: new Date().toISOString()
        }

        const now = new Date()
        const end = new Date(auction.endTime)
        let newEndTime = auction.endTime
        const minutesLeft = (end.getTime() - now.getTime()) / 60000
        let extended = false
        if (minutesLeft <= 5 && minutesLeft > 0) {
          newEndTime = new Date(end.getTime() + 5 * 60000).toISOString()
          extended = true
        }

        set(state => ({
          auctions: state.auctions.map(a =>
            a.id === auctionId
              ? {
                  ...a,
                  currentPrice: amount,
                  bidCount: a.bidCount + 1,
                  bidders: [newBidder, ...a.bidders],
                  endTime: newEndTime,
                  originalEndTime: a.originalEndTime || a.endTime,
                }
              : a
          )
        }))

        if (extended) {
          const notif: Notification = {
            id: generateId(),
            type: 'auction',
            title: '拍卖延时提醒',
            content: `【${auction.artwork.title}】结束前5分钟内有新出价，拍卖已自动延时5分钟`,
            read: false,
            time: new Date().toISOString(),
            relatedId: auctionId
          }
          set(state => ({ notifications: [notif, ...state.notifications] }))
        }
        return true
      },

      registerExhibition: (exhibitionId) => {
        const user = get().currentUser
        if (!user) return false
        set(state => ({
          exhibitions: state.exhibitions.map(e =>
            e.id === exhibitionId
              ? {
                  ...e,
                  registered: true,
                  registeredCount: e.registeredCount + 1,
                  ticketId: `tk${Date.now()}`,
                  ticketCode: `ART-${new Date().getFullYear()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`
                }
              : e
          )
        }))
        return true
      },

      checkInExhibition: (ticketCode) => {
        set(state => ({
          exhibitions: state.exhibitions.map(e =>
            e.ticketCode === ticketCode ? { ...e, checkedIn: true } : e
          )
        }))
        return true
      },

      markNotificationRead: (id) => set(state => ({
        notifications: state.notifications.map(n => n.id === id ? { ...n, read: true } : n)
      })),

      markAllNotificationsRead: () => set(state => ({
        notifications: state.notifications.map(n => ({ ...n, read: true }))
      })),

      setSelectedArtwork: (artwork) => set({ selectedArtwork: artwork }),
      setSelectedAuction: (auction) => set({ selectedAuction: auction }),

      payOrder: (paymentId, method) => {
        const payment = get().payments.find(p => p.id === paymentId)
        if (!payment) return
        set(state => ({
          payments: state.payments.map(p =>
            p.id === paymentId ? { ...p, status: '已支付', paidTime: new Date().toISOString(), method } : p
          ),
          logistics: state.logistics.map(l =>
            l.orderId === payment.orderId
              ? {
                  ...l,
                  status: '已取件',
                  currentLocation: '上海市黄浦区艺术中心',
                  history: generateTrackingLocations()
                }
              : l
          )
        }))
        get().addTradeAmount(payment.amount)
      },

      updateAuctionEndTime: (auctionId, newEndTime) => set(state => ({
        auctions: state.auctions.map(a => a.id === auctionId ? { ...a, endTime: newEndTime } : a)
      })),

      updateCurrentUserMember: () => {
        const user = get().currentUser
        if (!user) return
        const info = calcMemberLevel(user.totalTradeAmount, user.collectionCount)
        const updated: User = {
          ...user,
          memberLevel: info.level,
          nextLevel: info.nextLevel,
          upgradeProgress: info.upgradeProgress,
          freeAuthCount: info.freeAuthCount,
        }
        set(state => ({
          currentUser: updated,
          users: state.users.map(u => u.id === user.id ? updated : u)
        }))
      },

      addTradeAmount: (amount) => {
        const user = get().currentUser
        if (!user) return
        set(state => ({
          currentUser: state.currentUser ? { ...state.currentUser, totalTradeAmount: state.currentUser.totalTradeAmount + amount } : null,
          users: state.users.map(u => u.id === user.id ? { ...u, totalTradeAmount: u.totalTradeAmount + amount } : u)
        }))
        get().updateCurrentUserMember()
      },

      addCollectionCount: (n) => {
        const user = get().currentUser
        if (!user) return
        set(state => ({
          currentUser: state.currentUser ? { ...state.currentUser, collectionCount: state.currentUser.collectionCount + n } : null,
          users: state.users.map(u => u.id === user.id ? { ...u, collectionCount: u.collectionCount + n } : u)
        }))
        get().updateCurrentUserMember()
      },

      advanceLogistics: (logisticsId) => {
        const statuses: Logistics['status'][] = ['待取件', '已取件', '运输中', '运输中', '派送中', '已签收']
        const locations = [
          '上海市黄浦区艺术中心',
          '上海市浦东新区转运中心',
          '南京市分拨中心',
          '徐州市转运站',
          '济南市分拣中心',
          '北京市朝阳区营业点'
        ]
        const descriptions = [
          '物流专员已上门取件，恒温包装完成',
          '快件已到达上海转运中心，正在安检',
          '快件已从上海发出，下一站：南京',
          '快件已到达济南分拨中心',
          '快件正在派送中，派送员：张师傅 138****8888',
          '快件已由本人签收，感谢使用 ArtVault 物流'
        ]
        set(state => ({
          logistics: state.logistics.map(l => {
            if (l.id !== logisticsId) return l
            const idx = statuses.indexOf(l.status)
            const nextIdx = Math.min(idx + 1, statuses.length - 1)
            const nextStatus = statuses[nextIdx]
            const newEvent = {
              time: new Date().toISOString(),
              status: nextStatus,
              location: locations[nextIdx],
              description: descriptions[nextIdx]
            }
            return {
              ...l,
              status: nextStatus,
              currentLocation: locations[nextIdx],
              history: [...l.history, newEvent]
            }
          })
        }))
      },

      getDashboardStats: () => {
        const { auctions, users, logistics, artworks, payments } = get()
        const totalRevenue = auctions
          .filter(a => a.status === '已成交')
          .reduce((s, a) => s + a.currentPrice, 0)
          + payments.filter(p => p.status === '已支付').reduce((s, p) => s + p.amount, 0)
        const completedAuctions = auctions.filter(a => ['已结束', '已成交'].includes(a.status)).length
        const categoryHeat = AUCTION_CATEGORIES.map(cat => {
          const catAuctions = auctions.filter(a => a.artwork.category === cat)
          return {
            category: cat,
            volume: catAuctions.length,
            revenue: catAuctions.reduce((s, a) => s + a.currentPrice, 0)
          }
        }).filter(x => x.volume > 0 || x.revenue > 0)
        const days = Array.from({ length: 7 }, (_, i) => {
          const d = new Date()
          d.setDate(d.getDate() - (6 - i))
          return `${d.getMonth() + 1}/${d.getDate()}`
        })
        const userActivity = days.map(d => ({
          day: d,
          active: 30 + Math.floor(Math.random() * 80),
          new: 2 + Math.floor(Math.random() * 15)
        }))
        const logisticsStats = [
          { status: '待取件', count: logistics.filter(l => l.status === '待取件').length },
          { status: '已取件', count: logistics.filter(l => l.status === '已取件').length },
          { status: '运输中', count: logistics.filter(l => l.status === '运输中').length },
          { status: '派送中', count: logistics.filter(l => l.status === '派送中').length },
          { status: '已签收', count: logistics.filter(l => l.status === '已签收').length },
        ]
        const delivered = logistics.filter(l => l.status === '已签收').length
        const totalL = logistics.length || 1
        return {
          totalRevenue,
          revenueChange: 12.5,
          totalAuctions: completedAuctions,
          auctionChange: 8.2,
          totalUsers: users.length,
          userChange: 15.3,
          logisticsRate: Math.round((delivered / totalL) * 1000) / 10,
          insuranceRate: 2.1,
          categoryHeat,
          userActivity,
          logisticsStats,
          insuranceStats: [
            { type: '运输险', count: 156, amount: 78000 },
            { type: '财产险', count: 89, amount: 267000 },
            { type: '综合险', count: 45, amount: 180000 },
          ]
        }
      },

      getPrediction: () => mockPrediction,

      getMonthlyReport: () => {
        const { auctions, users, logistics } = get()
        const categoryStats = AUCTION_CATEGORIES.map(cat => {
          const catAuctions = auctions.filter(a => a.artwork.category === cat && ['已结束', '已成交'].includes(a.status))
          const volume = catAuctions.length
          const revenue = catAuctions.reduce((s, a) => s + a.currentPrice, 0)
          return {
            category: cat,
            volume,
            revenue,
            avgPrice: volume > 0 ? Math.round(revenue / volume) : 0
          }
        })
        const delivered = logistics.filter(l => l.status === '已签收').length
        const totalL = logistics.length || 1
        return {
          month: new Date().toISOString().slice(0, 7),
          categoryStats,
          userGrowth: {
            total: users.length,
            new: Math.floor(users.length * 0.15),
            active: Math.floor(users.length * 0.6)
          },
          satisfaction: 96.8,
          logisticsTimeliness: Math.round((delivered / totalL) * 1000) / 10,
          insuranceDetails: {
            total: 290,
            paid: 275,
            pending: 15,
            amount: 525000
          }
        }
      },

      exportMonthlyReportCSV: () => {
        const report = get().getMonthlyReport()
        const rows: Record<string, any>[] = []
        rows.push({ 指标: '统计月份', 值: report.month })
        rows.push({ 指标: '平台总用户数', 值: report.userGrowth.total })
        rows.push({ 指标: '本月新增用户', 值: report.userGrowth.new })
        rows.push({ 指标: '月活跃用户', 值: report.userGrowth.active })
        rows.push({ 指标: '用户满意度(%)', 值: report.satisfaction })
        rows.push({ 指标: '物流时效达成率(%)', 值: report.logisticsTimeliness })
        rows.push({ 指标: '保险保单总数', 值: report.insuranceDetails.total })
        rows.push({ 指标: '保险已赔付', 值: report.insuranceDetails.paid })
        rows.push({ 指标: '保险待处理', 值: report.insuranceDetails.pending })
        rows.push({ 指标: '保险赔付总额(元)', 值: report.insuranceDetails.amount })
        rows.push({})
        rows.push({ 指标: '=== 分品类统计 ===', 值: '' })
        rows.push({ 指标: '品类', 值: '成交量' })
        report.categoryStats.forEach(c => {
          rows.push({ 指标: c.category, 值: `${c.volume}件 / 成交额¥${c.revenue.toLocaleString()} / 均价¥${c.avgPrice.toLocaleString()}` })
        })
        exportToCSV(rows, `ArtVault月度运营报表_${report.month}.csv`)
      },

      getCollectionReport: () => {
        const { collections } = get()
        const totalCost = collections.reduce((s, c) => s + c.purchasePrice, 0)
        const totalValue = collections.reduce((s, c) => s + c.currentValue, 0)
        const totalProfit = totalValue - totalCost
        const profitRate = totalCost > 0 ? Math.round((totalProfit / totalCost) * 1000) / 10 : 0
        const catMap = new Map<string, { value: number; count: number }>()
        collections.forEach(c => {
          const cat = c.artwork.category
          if (!catMap.has(cat)) catMap.set(cat, { value: 0, count: 0 })
          const e = catMap.get(cat)!
          e.value += c.currentValue
          e.count += 1
        })
        const categoryDistribution = Array.from(catMap.entries()).map(([category, v]) => ({
          category, ...v
        }))
        const eraMap = new Map<string, { value: number; count: number }>()
        collections.forEach(c => {
          const era = c.artwork.era
          if (!eraMap.has(era)) eraMap.set(era, { value: 0, count: 0 })
          const e = eraMap.get(era)!
          e.value += c.currentValue
          e.count += 1
        })
        const eraDistribution = Array.from(eraMap.entries()).map(([era, v]) => ({ era, ...v }))
        const months = Array.from({ length: 6 }, (_, i) => {
          const d = new Date()
          d.setMonth(d.getMonth() - (5 - i))
          return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
        })
        const monthlyValueHistory = months.map((m, i) => ({
          month: m,
          value: Math.round(totalValue * (0.6 + i * 0.08))
        }))
        const topPerformers = [...collections]
          .sort((a, b) => b.valueChangePercent - a.valueChangePercent)
          .slice(0, 3)
        return {
          totalValue,
          totalCost,
          totalProfit,
          profitRate,
          topPerformers,
          categoryDistribution,
          eraDistribution,
          monthlyValueHistory,
        }
      }
    }),
    {
      name: 'art-vault-storage',
      partialize: (state) => ({
        currentUser: state.currentUser,
        authStatus: state.authStatus,
        users: state.users,
        artworks: state.artworks,
        auctions: state.auctions,
        notifications: state.notifications,
        exhibitions: state.exhibitions,
        collections: state.collections,
        payments: state.payments,
        logistics: state.logistics,
        contracts: state.contracts,
      }),
    }
  )
)
