export type UserRole = 'user' | 'admin'
export type MemberLevel = '普通' | '银卡' | '金卡' | '钻石'
export type AuthStatus = 'authenticating' | 'authenticated' | 'unauthenticated'

export interface User {
  id: string
  username: string
  email: string
  passwordHash: string
  avatar: string
  phone: string
  realName: string
  memberLevel: MemberLevel
  totalTradeAmount: number
  collectionCount: number
  upgradeProgress: number
  nextLevel: MemberLevel | null
  freeAuthCount: number
  createdAt: string
}

export interface Artwork {
  id: string
  title: string
  author: string
  era: string
  category: string
  description: string
  images: string[]
  dimensions: string
  material: string
  condition: string
  provenance: string
  authenticityScore: number
  authenticityResult: '真品' | '赝品' | '存疑'
  estimatedValueMin: number
  estimatedValueMax: number
  ownerId: string
  ownerName: string
  createdAt: string
  isAuctioning: boolean
  recommendedBuyers: Buyer[]
}

export interface Buyer {
  id: string
  name: string
  avatar: string
  matchScore: number
  interestCategories: string[]
  budget: string
  pastPurchases: number
}

export interface Auction {
  id: string
  artworkId: string
  artwork: Artwork
  startingPrice: number
  currentPrice: number
  bidCount: number
  bidders: Bidder[]
  startTime: string
  endTime: string
  originalEndTime: string
  status: '即将开始' | '进行中' | '已结束' | '已成交'
  winnerId: string | null
  winnerName: string | null
  reservePrice: number
  incrementRule: number
}

export interface Bidder {
  id: string
  name: string
  avatar: string
  amount: number
  time: string
}

export interface Contract {
  id: string
  auctionId: string
  artworkTitle: string
  sellerName: string
  buyerName: string
  finalPrice: number
  signTime: string
  status: '待签署' | '已签署' | '已完成'
}

export interface Payment {
  id: string
  orderId: string
  amount: number
  method: string
  status: '待支付' | '处理中' | '已支付' | '已退款'
  createTime: string
  paidTime: string | null
}

export interface Logistics {
  id: string
  orderId: string
  artworkTitle: string
  carrier: string
  trackingNo: string
  status: '待取件' | '已取件' | '运输中' | '派送中' | '已签收'
  currentLocation: string
  estimatedArrival: string
  history: LogisticsEvent[]
}

export interface LogisticsEvent {
  time: string
  status: string
  location: string
  description: string
}

export interface CollectionItem {
  id: string
  artworkId: string
  artwork: Artwork
  purchasePrice: number
  purchaseDate: string
  currentValue: number
  valueChangePercent: number
  notes: string
}

export interface CollectionReport {
  totalValue: number
  totalCost: number
  totalProfit: number
  profitRate: number
  topPerformers: CollectionItem[]
  categoryDistribution: { category: string; value: number; count: number }[]
  eraDistribution: { era: string; value: number; count: number }[]
  monthlyValueHistory: { month: string; value: number }[]
}

export interface Exhibition {
  id: string
  title: string
  description: string
  coverImage: string
  location: string
  online: boolean
  offline: boolean
  startTime: string
  endTime: string
  capacity: number
  registeredCount: number
  registered: boolean
  ticketId: string | null
  ticketCode: string | null
  checkedIn: boolean
  featuredArtworks: string[]
}

export interface Notification {
  id: string
  type: 'system' | 'auction' | 'payment' | 'logistics' | 'membership' | 'exhibition'
  title: string
  content: string
  read: boolean
  time: string
  relatedId: string
}

export interface DashboardStats {
  totalRevenue: number
  revenueChange: number
  totalAuctions: number
  auctionChange: number
  totalUsers: number
  userChange: number
  logisticsRate: number
  insuranceRate: number
  categoryHeat: { category: string; volume: number; revenue: number }[]
  userActivity: { day: string; active: number; new: number }[]
  logisticsStats: { status: string; count: number }[]
  insuranceStats: { type: string; count: number; amount: number }[]
}

export interface Prediction {
  quarter: string
  hotCategories: { category: string; score: number; growth: number }[]
  strategySuggestions: string[]
  promotionFocus: string[]
  macroIndicators: { name: string; value: string; trend: 'up' | 'down' | 'stable' }[]
}

export interface MonthlyReport {
  month: string
  categoryStats: { category: string; volume: number; revenue: number; avgPrice: number }[]
  userGrowth: { total: number; new: number; active: number }
  satisfaction: number
  logisticsTimeliness: number
  insuranceDetails: { total: number; paid: number; pending: number; amount: number }
}
