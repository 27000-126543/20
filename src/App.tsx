import { Routes, Route } from 'react-router-dom'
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

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/auctions" element={<AuctionsPage />} />
        <Route path="/auctions/:id" element={<AuctionDetailPage />} />
        <Route path="/artworks" element={<ArtworksPage />} />
        <Route path="/artworks/:id" element={<ArtworkDetailPage />} />
        <Route path="/upload" element={<UploadPage />} />
        <Route path="/collection" element={<CollectionPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/exhibitions" element={<ExhibitionsPage />} />
        <Route path="/exhibitions/:id" element={<ExhibitionDetailPage />} />
        <Route path="/membership" element={<MembershipPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Route>
    </Routes>
  )
}
