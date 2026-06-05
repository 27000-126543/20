import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  User, Artwork, Auction, Contract, Payment, Logistics,
  CollectionItem, Exhibition, Notification, AuthStatus
} from '@/types'
import {
  mockUsers, mockArtworks, mockAuctions, mockContracts, mockPayments,
  mockLogistics, mockCollections, mockExhibitions, mockNotifications
} from '@/data/mockData'
import { generateId } from '@/lib/utils'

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

  login: (email: string, password: string) => boolean
  register: (username: string, email: string, password: string) => boolean
  logout: () => void

  addArtwork: (artwork: Omit<Artwork, 'id' | 'createdAt'>) => void
  placeBid: (auctionId: string, amount: number) => boolean
  registerExhibition: (exhibitionId: string) => boolean
  checkInExhibition: (ticketCode: string) => boolean
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
  setSelectedArtwork: (artwork: Artwork | null) => void
  setSelectedAuction: (auction: Auction | null) => void
  payOrder: (paymentId: string) => void
  updateAuctionEndTime: (auctionId: string, newEndTime: string) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      authStatus: 'authenticated',
      currentUser: mockUsers[0],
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

      login: (email, password) => {
        const user = get().users.find(u => u.email === email)
        if (user) {
          set({ currentUser: user, authStatus: 'authenticated' })
          return true
        }
        return false
      },
      register: (username, email, password) => {
        if (get().users.some(u => u.email === email)) return false
        const newUser: User = {
          id: generateId(),
          username, email,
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
        if (minutesLeft <= 5) {
          newEndTime = new Date(end.getTime() + 5 * 60000).toISOString()
        }

        set(state => ({
          auctions: state.auctions.map(a =>
            a.id === auctionId
              ? { ...a, currentPrice: amount, bidCount: a.bidCount + 1, bidders: [newBidder, ...a.bidders], endTime: newEndTime }
              : a
          )
        }))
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

      payOrder: (paymentId) => set(state => ({
        payments: state.payments.map(p =>
          p.id === paymentId ? { ...p, status: '已支付', paidTime: new Date().toISOString() } : p
        ),
        logistics: state.logistics.map(l =>
          l.orderId === state.payments.find(p => p.id === paymentId)?.orderId
            ? { ...l, status: '待取件' }
            : l
        )
      })),

      updateAuctionEndTime: (auctionId, newEndTime) => set(state => ({
        auctions: state.auctions.map(a => a.id === auctionId ? { ...a, endTime: newEndTime } : a)
      })),
    }),
    {
      name: 'art-vault-storage',
      partialize: (state) => ({
        currentUser: state.currentUser,
        authStatus: state.authStatus,
        artworks: state.artworks,
        auctions: state.auctions,
        notifications: state.notifications,
        exhibitions: state.exhibitions,
        collections: state.collections,
      }),
    }
  )
)
