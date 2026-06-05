import type {
  User, Artwork, Auction, Contract, Payment, Logistics,
  CollectionItem, CollectionReport, Exhibition, Notification,
  DashboardStats, Prediction, MonthlyReport, Bidder
} from '@/types'
import { generateId, randomInRange, pickRandom } from '@/lib/utils'

const img = (seed: string) =>
  `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(seed)}&image_size=square`

export const categories = ['中国书画', '油画', '瓷器', '玉器', '青铜器', '雕塑', '珠宝', '古籍善本', '家具', '钱币邮票']
export const eras = ['唐代', '宋代', '元代', '明代', '清代', '民国', '近现代', '当代']

const authors = [
  '齐白石', '张大千', '徐悲鸿', '吴冠中', '潘天寿', '傅抱石', '李可染', '黄宾虹',
  '林风眠', '任伯年', '范曾', '启功', '何家英', '刘小东', '岳敏君', '草间弥生',
  '毕加索', '梵高', '莫奈', '达芬奇'
]

export const mockUsers: User[] = [
  {
    id: 'u1', username: '收藏家老王', email: 'wang@example.com',
    passwordHash: '',
    avatar: 'https://i.pravatar.cc/100?img=12', phone: '138****8888', realName: '王建国',
    memberLevel: '金卡', totalTradeAmount: 8650000, collectionCount: 42,
    upgradeProgress: 72, nextLevel: '钻石', freeAuthCount: 5,
    createdAt: '2023-01-15T10:30:00'
  },
  {
    id: 'u2', username: '艺术女神', email: 'li@example.com',
    passwordHash: '',
    avatar: 'https://i.pravatar.cc/100?img=5', phone: '139****6666', realName: '李美华',
    memberLevel: '钻石', totalTradeAmount: 28800000, collectionCount: 156,
    upgradeProgress: 100, nextLevel: null, freeAuthCount: 99,
    createdAt: '2022-06-20T08:15:00'
  },
  {
    id: 'u3', username: '新手收藏家', email: 'zhang@example.com',
    passwordHash: '',
    avatar: 'https://i.pravatar.cc/100?img=33', phone: '137****5555', realName: '张小明',
    memberLevel: '银卡', totalTradeAmount: 320000, collectionCount: 8,
    upgradeProgress: 35, nextLevel: '金卡', freeAuthCount: 2,
    createdAt: '2024-03-10T14:20:00'
  }
]

function createArtwork(seed: string, title: string, category: string, era: string, author: string): Artwork {
  const min = randomInRange(50000, 5000000)
  const max = Math.floor(min * randomInRange(130, 180) / 100)
  const score = randomInRange(70, 99)
  return {
    id: generateId(), title, author, era, category,
    description: `这件${era}${category}精品，出自名家${author}之手。作品保存完好，笔法精妙，具有极高的艺术价值和收藏价值。经多位专家联合鉴定，为市场罕见之佳作。`,
    images: [
      img(`${seed} 艺术品 ${title}`),
      img(`${seed} ${title} 细节`),
      img(`${seed} ${title} 背面`)
    ],
    dimensions: `${randomInRange(30, 200)} × ${randomInRange(30, 150)} cm`,
    material: pickRandom(['纸本设色', '绢本设色', '布面油画', '青花瓷', '和田玉', '青铜', '紫檀木']),
    condition: pickRandom(['完美', '优秀', '良好', '轻微瑕疵']),
    provenance: pickRandom(['知名藏家私藏', '拍卖行旧藏', '博物馆回流', '传承有序', '海外回流']),
    authenticityScore: score,
    authenticityResult: score >= 90 ? '真品' : score >= 75 ? '存疑' : '赝品',
    estimatedValueMin: min,
    estimatedValueMax: max,
    ownerId: 'u1',
    ownerName: '收藏家老王',
    createdAt: new Date(Date.now() - randomInRange(1, 180) * 86400000).toISOString(),
    isAuctioning: Math.random() > 0.5,
    recommendedBuyers: Array.from({ length: 3 }, (_, i) => ({
      id: `b${i}`,
      name: pickRandom(['雅集轩主人', '墨韵阁', '藏珍楼', '静心斋', '博古堂']),
      avatar: `https://i.pravatar.cc/100?img=${20 + i}`,
      matchScore: randomInRange(75, 98),
      interestCategories: [category, pickRandom(categories), pickRandom(categories)],
      budget: `¥${randomInRange(100, 5000)}万+`,
      pastPurchases: randomInRange(5, 200)
    }))
  }
}

export const mockArtworks: Artwork[] = [
  createArtwork('a1', '山水长卷图', '中国书画', '清代', '石涛'),
  createArtwork('a2', '奔马图', '中国书画', '近现代', '徐悲鸿'),
  createArtwork('a3', '青花瓷缠枝莲纹罐', '瓷器', '明代', '佚名'),
  createArtwork('a4', '和田白玉观音像', '玉器', '清代', '佚名'),
  createArtwork('a5', '荷塘月色', '油画', '当代', '吴冠中'),
  createArtwork('a6', '虾趣图', '中国书画', '近现代', '齐白石'),
  createArtwork('a7', '青铜饕餮纹鼎', '青铜器', '商代', '佚名'),
  createArtwork('a8', '人物肖像', '油画', '近现代', '徐悲鸿'),
  createArtwork('a9', '翡翠观音挂件', '珠宝', '清代', '佚名'),
  createArtwork('a10', '兰亭集序抄本', '古籍善本', '唐代', '褚遂良'),
]

function createBidders(count: number): Bidder[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `bid${i}`,
    name: pickRandom(['藏家A', '藏家B', '雅集轩', '墨韵阁', '博古堂', '静心斋', '收藏家小李', '艺术投资者']),
    avatar: `https://i.pravatar.cc/100?img=${40 + i}`,
    amount: 0,
    time: new Date(Date.now() - randomInRange(1, 7200) * 1000).toISOString()
  }))
}

export const mockAuctions: Auction[] = [
  {
    id: 'auc1',
    artworkId: 'a1',
    artwork: mockArtworks[0],
    startingPrice: 800000,
    currentPrice: 2350000,
    bidCount: 28,
    bidders: createBidders(10),
    startTime: new Date(Date.now() - 86400000).toISOString(),
    endTime: new Date(Date.now() + 3600000 * 2).toISOString(),
    originalEndTime: new Date(Date.now() + 3600000 * 2).toISOString(),
    status: '进行中',
    winnerId: null,
    winnerName: null,
    reservePrice: 1000000,
    incrementRule: 10000
  },
  {
    id: 'auc2',
    artworkId: 'a2',
    artwork: mockArtworks[1],
    startingPrice: 500000,
    currentPrice: 1880000,
    bidCount: 15,
    bidders: createBidders(8),
    startTime: new Date(Date.now() - 3600000 * 5).toISOString(),
    endTime: new Date(Date.now() + 86400000).toISOString(),
    originalEndTime: new Date(Date.now() + 86400000).toISOString(),
    status: '进行中',
    winnerId: null,
    winnerName: null,
    reservePrice: 600000,
    incrementRule: 10000
  },
  {
    id: 'auc3',
    artworkId: 'a3',
    artwork: mockArtworks[2],
    startingPrice: 1200000,
    currentPrice: 1200000,
    bidCount: 0,
    bidders: [],
    startTime: new Date(Date.now() + 3600000 * 24 * 2).toISOString(),
    endTime: new Date(Date.now() + 3600000 * 24 * 5).toISOString(),
    originalEndTime: new Date(Date.now() + 3600000 * 24 * 5).toISOString(),
    status: '即将开始',
    winnerId: null,
    winnerName: null,
    reservePrice: 1500000,
    incrementRule: 50000
  },
  {
    id: 'auc4',
    artworkId: 'a5',
    artwork: mockArtworks[4],
    startingPrice: 3000000,
    currentPrice: 5680000,
    bidCount: 42,
    bidders: createBidders(12),
    startTime: new Date(Date.now() - 86400000 * 3).toISOString(),
    endTime: new Date(Date.now() - 600000).toISOString(),
    originalEndTime: new Date(Date.now() - 600000).toISOString(),
    status: '已成交',
    winnerId: 'u2',
    winnerName: '艺术女神',
    reservePrice: 3500000,
    incrementRule: 100000
  },
]

mockAuctions[0].bidders[0].amount = 2350000
mockAuctions[1].bidders[0].amount = 1880000
mockAuctions[3].bidders[0].amount = 5680000

export const mockContracts: Contract[] = [
  {
    id: 'c1',
    auctionId: 'auc4',
    artworkTitle: '荷塘月色',
    sellerName: '收藏家老王',
    buyerName: '艺术女神',
    finalPrice: 5680000,
    signTime: new Date(Date.now() - 3600000).toISOString(),
    status: '已签署'
  }
]

export const mockPayments: Payment[] = [
  {
    id: 'p1',
    orderId: 'auc4',
    amount: 5680000,
    method: '银行转账',
    status: '处理中',
    createTime: new Date(Date.now() - 1800000).toISOString(),
    paidTime: null
  }
]

export const mockLogistics: Logistics[] = [
  {
    id: 'l1',
    orderId: 'auc4',
    artworkTitle: '荷塘月色',
    carrier: '顺丰艺术品专线',
    trackingNo: 'SF-ART-2024-88562',
    status: '运输中',
    currentLocation: '上海市浦东新区转运中心',
    estimatedArrival: new Date(Date.now() + 86400000 * 2).toISOString(),
    history: [
      { time: new Date(Date.now() - 3600000 * 12).toISOString(), status: '已取件', location: '北京市朝阳区', description: '物流专员上门取件，完成艺术品包装' },
      { time: new Date(Date.now() - 3600000 * 8).toISOString(), status: '运输中', location: '北京大兴国际机场', description: '艺术品已装机，全程恒温恒湿' },
      { time: new Date(Date.now() - 3600000 * 2).toISOString(), status: '运输中', location: '上海浦东国际机场', description: '航班已到达，正在清关' },
      { time: new Date().toISOString(), status: '运输中', location: '上海市浦东新区转运中心', description: '已到达转运中心，准备派送' },
    ]
  }
]

export const mockCollections: CollectionItem[] = mockArtworks.slice(0, 6).map((art, i) => ({
  id: `col${i}`,
  artworkId: art.id,
  artwork: art,
  purchasePrice: Math.floor(art.estimatedValueMin * 0.8),
  purchaseDate: new Date(Date.now() - randomInRange(30, 720) * 86400000).toISOString(),
  currentValue: Math.floor(art.estimatedValueMax * 0.9),
  valueChangePercent: randomInRange(-10, 45),
  notes: pickRandom(['', '书房陈列佳品', '传承三代的传家宝', '某次拍卖的意外收获', ''])
}))

export const mockCollectionReport: CollectionReport = {
  totalValue: 28650000,
  totalCost: 15200000,
  totalProfit: 13450000,
  profitRate: 88.5,
  topPerformers: mockCollections.slice(0, 3),
  categoryDistribution: [
    { category: '中国书画', value: 12500000, count: 18 },
    { category: '瓷器', value: 6800000, count: 8 },
    { category: '玉器', value: 4200000, count: 6 },
    { category: '油画', value: 3500000, count: 5 },
    { category: '其他', value: 1650000, count: 5 },
  ],
  eraDistribution: [
    { era: '近现代', value: 9800000, count: 15 },
    { era: '清代', value: 8200000, count: 12 },
    { era: '明代', value: 5200000, count: 7 },
    { era: '宋代及以前', value: 3500000, count: 4 },
    { era: '当代', value: 1950000, count: 4 },
  ],
  monthlyValueHistory: [
    { month: '1月', value: 22000000 },
    { month: '2月', value: 23200000 },
    { month: '3月', value: 24500000 },
    { month: '4月', value: 25800000 },
    { month: '5月', value: 27200000 },
    { month: '6月', value: 28650000 },
  ]
}

export const mockExhibitions: Exhibition[] = [
  {
    id: 'ex1',
    title: '2024春季名家书画精品展',
    description: '汇集齐白石、徐悲鸿、张大千等近现代名家真迹50余件，呈现中国书画艺术的巅峰之作。',
    coverImage: img('艺术展览 名画展示 展厅'),
    location: '上海艺术中心 主展厅',
    online: true,
    offline: true,
    startTime: new Date(Date.now() + 86400000 * 5).toISOString(),
    endTime: new Date(Date.now() + 86400000 * 20).toISOString(),
    capacity: 500,
    registeredCount: 328,
    registered: true,
    ticketId: 'tk20240001',
    ticketCode: 'ART-2024-SPR-885621',
    checkedIn: false,
    featuredArtworks: ['山水长卷图', '奔马图', '虾趣图']
  },
  {
    id: 'ex2',
    title: '宋元明清瓷器珍品特展',
    description: '精选各代官窑精品30件，系统呈现中国古代制瓷工艺的辉煌成就。',
    coverImage: img('瓷器展览 青花瓷 博物馆'),
    location: '北京故宫博物院 延禧宫展厅',
    online: false,
    offline: true,
    startTime: new Date(Date.now() + 86400000 * 15).toISOString(),
    endTime: new Date(Date.now() + 86400000 * 45).toISOString(),
    capacity: 200,
    registeredCount: 156,
    registered: false,
    ticketId: null,
    ticketCode: null,
    checkedIn: false,
    featuredArtworks: ['青花瓷缠枝莲纹罐']
  },
  {
    id: 'ex3',
    title: '当代先锋艺术线上展',
    description: '汇集50位当代艺术家的实验性作品，探索艺术的未来边界。',
    coverImage: img('当代艺术展览 抽象 现代'),
    location: 'ArtVault 线上展厅',
    online: true,
    offline: false,
    startTime: new Date().toISOString(),
    endTime: new Date(Date.now() + 86400000 * 60).toISOString(),
    capacity: 10000,
    registeredCount: 5842,
    registered: false,
    ticketId: null,
    ticketCode: null,
    checkedIn: false,
    featuredArtworks: ['荷塘月色']
  },
]

export const mockNotifications: Notification[] = [
  { id: 'n1', type: 'auction', title: '您关注的拍品有新出价', content: '《山水长卷图》最新出价 ¥2,350,000', read: false, time: new Date(Date.now() - 300000).toISOString(), relatedId: 'auc1' },
  { id: 'n2', type: 'membership', title: '会员升级礼遇', content: '您距钻石会员仅差 ¥1,350,000 交易额！', read: false, time: new Date(Date.now() - 3600000).toISOString(), relatedId: 'membership' },
  { id: 'n3', type: 'logistics', title: '物流更新通知', content: '《荷塘月色》已到达上海转运中心', read: true, time: new Date(Date.now() - 7200000).toISOString(), relatedId: 'l1' },
  { id: 'n4', type: 'payment', title: '等待您的支付', content: '拍卖成交订单等待支付，请尽快完成', read: false, time: new Date(Date.now() - 1800000).toISOString(), relatedId: 'p1' },
  { id: 'n5', type: 'exhibition', title: '展览报名成功', content: '您已成功报名《2024春季名家书画精品展》', read: true, time: new Date(Date.now() - 86400000).toISOString(), relatedId: 'ex1' },
]

export const mockDashboard: DashboardStats = {
  totalRevenue: 125680000,
  revenueChange: 18.5,
  totalAuctions: 486,
  auctionChange: 22.3,
  totalUsers: 18650,
  userChange: 12.8,
  logisticsRate: 97.2,
  insuranceRate: 0.8,
  categoryHeat: categories.map(c => ({
    category: c,
    volume: randomInRange(20, 150),
    revenue: randomInRange(5000000, 30000000)
  })),
  userActivity: Array.from({ length: 7 }, (_, i) => {
    const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    return { day: days[i], active: randomInRange(1200, 3500), new: randomInRange(50, 200) }
  }),
  logisticsStats: [
    { status: '待取件', count: 12 },
    { status: '运输中', count: 48 },
    { status: '派送中', count: 8 },
    { status: '已签收', count: 418 },
  ],
  insuranceStats: [
    { type: '运输险', count: 456, amount: 2280000 },
    { type: '仓储险', count: 312, amount: 3120000 },
    { type: '综合险', count: 124, amount: 3720000 },
    { type: '理赔中', count: 4, amount: 850000 },
  ]
}

export const mockPrediction: Prediction = {
  quarter: '2024 Q3',
  hotCategories: [
    { category: '当代艺术', score: 95, growth: 28.5 },
    { category: '瓷器精品', score: 88, growth: 15.2 },
    { category: '近现代书画', score: 82, growth: 12.8 },
    { category: '玉器珠宝', score: 76, growth: 9.5 },
    { category: '古籍善本', score: 68, growth: 6.2 },
  ],
  strategySuggestions: [
    '建议增加当代艺术拍品数量，重点关注80后艺术家作品',
    '瓷器专场可安排独立夜场拍卖，提升成交溢价率',
    '书画专场可与权威机构联合认证，增强买家信心',
    '玉器珠宝可引入国际买家资源，拓展市场广度',
  ],
  promotionFocus: [
    '重点推广：年轻收藏家群体（35岁以下）',
    '拓展渠道：与私人银行、家族办公室合作',
    '内容营销：专家解读视频、收藏知识专栏',
    '国际市场：港台及东南亚藏家定向推广',
  ],
  macroIndicators: [
    { name: 'M2增速', value: '8.5%', trend: 'up' },
    { name: '高净值人群规模', value: '316万人', trend: 'up' },
    { name: '艺术品投资回报率', value: '12.8%', trend: 'stable' },
    { name: '通胀预期', value: '2.1%', trend: 'down' },
  ]
}

export const mockMonthlyReport: MonthlyReport = {
  month: '2024年5月',
  categoryStats: categories.map(c => ({
    category: c,
    volume: randomInRange(15, 80),
    revenue: randomInRange(3000000, 25000000),
    avgPrice: randomInRange(200000, 2000000)
  })),
  userGrowth: { total: 18650, new: 2180, active: 6850 },
  satisfaction: 4.8,
  logisticsTimeliness: 97.8,
  insuranceDetails: { total: 486, paid: 456, pending: 26, amount: 8980000 }
}

export const authorsList = authors
