import { useNavigate } from 'react-router-dom'
import { Shield, Eye, User } from 'lucide-react'
import type { Artwork } from '@/types'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { formatPriceShort } from '@/lib/utils'

export function ArtworkCard({ artwork }: { artwork: Artwork }) {
  const navigate = useNavigate()
  return (
    <Card onClick={() => navigate(`/artworks/${artwork.id}`)} className="group overflow-hidden">
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        <img
          src={artwork.images[0]}
          alt={artwork.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 flex gap-1.5">
          <Badge variant={artwork.authenticityResult === '真品' ? 'success' : artwork.authenticityResult === '存疑' ? 'warning' : 'danger'}>
            <Shield size={10} className="mr-1" />
            {artwork.authenticityResult} {artwork.authenticityScore}分
          </Badge>
        </div>
        {artwork.isAuctioning && (
          <div className="absolute top-3 right-3">
            <Badge variant="gold">拍卖中</Badge>
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-gold-600 font-medium">{artwork.category} · {artwork.era}</span>
          <span className="text-xs text-gray-400 flex items-center gap-1">
            <Eye size={12} /> {Math.floor(Math.random() * 5000) + 500}
          </span>
        </div>
        <h3 className="font-bold text-art-accent text-lg mb-1 line-clamp-1">{artwork.title}</h3>
        <p className="text-sm text-gray-500 flex items-center gap-1 mb-3">
          <User size={12} /> {artwork.author}
        </p>
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs text-gray-400">估值区间</p>
            <p className="text-gold-600 font-bold text-lg">
              {formatPriceShort(artwork.estimatedValueMin)} - {formatPriceShort(artwork.estimatedValueMax)}
            </p>
          </div>
          <span className="text-xs text-gray-400">{artwork.ownerName}</span>
        </div>
      </div>
    </Card>
  )
}
