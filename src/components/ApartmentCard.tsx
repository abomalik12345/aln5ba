import React from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Users, Bed, Bath, Star } from 'lucide-react'
import { Apartment } from '../lib/supabase'

interface ApartmentCardProps {
  apartment: Apartment & { 
    average_rating?: number
    review_count?: number
  }
}

const ApartmentCard: React.FC<ApartmentCardProps> = ({ apartment }) => {
  const firstImage = apartment.images?.[0] || 'https://img-wrapper.vercel.app/image?url=https://img-wrapper.vercel.app/image?url=https://img-wrapper.vercel.app/image?url=https://placehold.co/400x300'
  
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative">
        <img
          src={firstImage}
          alt={apartment.title}
          className="w-full h-48 object-cover"
        />
        <div className="absolute top-2 right-2 bg-blue-600 text-white px-2 py-1 rounded text-sm font-medium">
          {apartment.listing_type === 'rent' ? 'للإيجار' : 'للبيع'}
        </div>
      </div>

      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
          {apartment.title}
        </h3>

        <div className="flex items-center space-x-1 space-x-reverse text-gray-600 mb-2">
          <MapPin className="h-4 w-4" />
          <span className="text-sm">{apartment.city}</span>
        </div>

        <div className="flex items-center space-x-4 space-x-reverse text-gray-600 mb-3">
          <div className="flex items-center space-x-1 space-x-reverse">
            <Bed className="h-4 w-4" />
            <span className="text-sm">{apartment.bedrooms}</span>
          </div>
          <div className="flex items-center space-x-1 space-x-reverse">
            <Bath className="h-4 w-4" />
            <span className="text-sm">{apartment.bathrooms}</span>
          </div>
          <div className="flex items-center space-x-1 space-x-reverse">
            <Users className="h-4 w-4" />
            <span className="text-sm">حتى {apartment.max_guests}</span>
          </div>
        </div>

        {apartment.average_rating && (
          <div className="flex items-center space-x-1 space-x-reverse mb-3">
            <Star className="h-4 w-4 text-yellow-400 fill-current" />
            <span className="text-sm font-medium">{apartment.average_rating.toFixed(1)}</span>
            <span className="text-sm text-gray-500">({apartment.review_count} تقييم)</span>
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="text-lg font-bold text-blue-600">
            {apartment.listing_type === 'rent' 
              ? `${apartment.price_per_night.toFixed(0)} ج.م / ليلة`
              : `${apartment.sale_price?.toFixed(0)} ج.م`
            }
          </div>
          <Link
            to={`/apartment/${apartment.id}`}
            className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            عرض التفاصيل
          </Link>
        </div>
      </div>
    </div>
  )
}

export default ApartmentCard
