import { useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import HomePage from '@/pages/HomePage'
import AuctionsPage from '@/pages/AuctionsPage'
import AuctionDetailPage from '@/pages/AuctionDetailPage'
import ArtworksPage from '@/pages/ArtworksPage'
import ArtworkDetailPage from '@/pages/ArtworkDetailPage'
import UploadPage from '@/pages/UploadPage'
import CollectionPage from '@/pages/CollectionPage'
import OrdersPage from '@/pages/OrdersPage'
import ExhibitionsPage from '@/pages/ExhibitionsPage'
import ExhibitionDetailPage from '@/pages/ExhibitionDetailPage'
import MembershipPage from '@/pages/MembershipPage'
import AdminPage from '@/pages/AdminPage'
import LoginPage from '@/pages/LoginPage'
import { useAppStore } from '@/store/useAppStore'
import { hashPassword } from '@/lib/utils'

function RequireAuth({ children }: { children: JSX.Element }) {
  const { currentUser, authStatus } = useAppStore()
  const location = useLocation()
  if (!currentUser || authStatus !== 'authenticated') {
    return <Navigate to="/login" state={{ from: location }} replace />
  }
  return children
}

export default function App() {
  const { tick, users, logistics, advanceLogistics } = useAppStore()

  useEffect(() => {
    const init = async () => {
      const DEFAULT_PWD = '123456'
      const needUpdate = users.some(u => !(u as any).passwordHash)
      if (needUpdate) {
        const hash = await hashPassword(DEFAULT_PWD)
        useAppStore.setState(s => ({
          users: s.users.map(u => (!(u as any).passwordHash ? { ...u, passwordHash: hash } : u))
        }))
      }
    }
    init()
  }, [])

  useEffect(() => {
    const timer = setInterval(() => {
      tick()
    }, 1000)
    return () => clearInterval(timer)
  }, [tick])

  useEffect(() => {
    const timer = setInterval(() => {
      const inTransit = logistics.filter(l => ['已取件', '运输中', '派送中'].includes(l.status))
      if (inTransit.length > 0) {
        const pick = inTransit[Math.floor(Math.random() * inTransit.length)]
        advanceLogistics(pick.id)
      }
    }, 15000)
    return () => clearInterval(timer)
  }, [logistics, advanceLogistics])

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/auctions" element={<AuctionsPage />} />
        <Route path="/auctions/:id" element={<AuctionDetailPage />} />
        <Route path="/artworks" element={<ArtworksPage />} />
        <Route path="/artworks/:id" element={<ArtworkDetailPage />} />
        <Route path="/upload" element={<RequireAuth><UploadPage /></RequireAuth>} />
        <Route path="/collection" element={<RequireAuth><CollectionPage /></RequireAuth>} />
        <Route path="/orders" element={<RequireAuth><OrdersPage /></RequireAuth>} />
        <Route path="/exhibitions" element={<ExhibitionsPage />} />
        <Route path="/exhibitions/:id" element={<ExhibitionDetailPage />} />
        <Route path="/membership" element={<RequireAuth><MembershipPage /></RequireAuth>} />
        <Route path="/admin" element={<RequireAuth><AdminPage /></RequireAuth>} />
      </Route>
    </Routes>
  )
}
