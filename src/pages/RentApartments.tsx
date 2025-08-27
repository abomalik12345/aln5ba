import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import ApartmentCard from '../components/ApartmentCard'
import SearchForm from '../components/SearchForm'
import { supabase, Apartment } from '../lib/supabase'
import { Filter, Grid, List } from 'lucide-react'
import toast from 'react-hot-toast'

const RentApartments: React.FC = () => {
  const [apartments, setApartments] = useState<(Apartment & { average_rating?: number; review_count?: number })[]>([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    bedrooms: '',
    city: 'أسوان',
  })

  useEffect(() => {
    fetchApartments()
  }, [filters])

  const fetchApartments = async () => {
    try {
      setLoading(true)
      let query = supabase
        .from('apartments')
        .select(`
          *,
          reviews(rating)
        `)
        .eq('listing_type', 'rent')
        .eq('is_published', true)
        .order('created_at', { ascending: false })

      if (filters.minPrice) {
        query = query.gte('price_per_night', parseFloat(filters.minPrice))
      }
      if (filters.maxPrice) {
        query = query.lte('price_per_night', parseFloat(filters.maxPrice))
      }
      if (filters.bedrooms) {
        query = query.eq('bedrooms', parseInt(filters.bedrooms))
      }
      if (filters.city) {
        query = query.ilike('city', `%${filters.city}%`)
      }

      const { data, error } = await query

      if (error) throw error

      const apartmentsWithRating = data.map(apartment => ({
        ...apartment,
        average_rating: apartment.reviews?.length > 0
          ? apartment.reviews.reduce((sum: number, review: any) => sum + review.rating, 0) / apartment.reviews.length
          : 0,
        review_count: apartment.reviews?.length || 0
      }))

      setApartments(apartmentsWithRating)
    } catch (error: any) {
      toast.error('خطأ في تحميل الشقق')
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (searchData: any) => {
    console.log('Search data:', searchData)
    // يمكن إضافة منطق البحث هنا
  }

  const handleFilterChange = (filterName: string, value: string) => {
    setFilters(prev => ({ ...prev, [filterName]: value }))
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-blue-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-10"
          >
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              شقق للإيجار في أسوان
            </h1>
            <p className="text-xl text-blue-100 max-w-2xl mx-auto">
              اكتشف أفضل الشقق الفندقية للإيجار اليومي في أسوان
            </p>
          </motion.div>

          <SearchForm onSearch={handleSearch} className="max-w-4xl mx-auto" />
        </div>
      </section>

      {/* Filters and Results */}
      <section className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Filters */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <Filter className="h-5 w-5 ml-2" />
                تصفية النتائج
              </h3>
              <div className="flex items-center space-x-2 space-x-reverse">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-md ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  <Grid className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-md ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  <List className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  أقل سعر (ج.م)
                </label>
                <input
                  type="number"
                  value={filters.minPrice}
                  onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="من"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  أقصى سعر (ج.م)
                </label>
                <input
                  type="number"
                  value={filters.maxPrice}
                  onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="إلى"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  عدد الغرف
                </label>
                <select
                  value={filters.bedrooms}
                  onChange={(e) => handleFilterChange('bedrooms', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">الكل</option>
                  <option value="1">غرفة واحدة</option>
                  <option value="2">غرفتان</option>
                  <option value="3">3 غرف</option>
                  <option value="4">4 غرف</option>
                  <option value="5">5+ غرف</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  المدينة
                </label>
                <input
                  type="text"
                  value={filters.city}
                  onChange={(e) => handleFilterChange('city', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-100"
                  placeholder="أسوان"
                  readOnly
                />
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="mb-6">
            <p className="text-gray-600">
              تم العثور على <span className="font-semibold">{apartments.length}</span> شقة
            </p>
          </div>

          {loading ? (
            <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
              {[...Array(6)].map((_, index) => (
                <div key={index} className="bg-gray-200 rounded-lg h-80 animate-pulse"></div>
              ))}
            </div>
          ) : apartments.length > 0 ? (
            <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
              {apartments.map((apartment, index) => (
                <motion.div
                  key={apartment.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <ApartmentCard apartment={apartment} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">لا توجد شقق متاحة حالياً في أسوان</p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default RentApartments
