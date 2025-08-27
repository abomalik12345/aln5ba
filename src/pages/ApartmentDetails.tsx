import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { supabase, Apartment, Review, Booking } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { MapPin, Users, Bed, Bath, Star, Calendar, ArrowLeft, Heart } from 'lucide-react'
import toast from 'react-hot-toast'

const ApartmentDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [apartment, setApartment] = useState<Apartment | null>(null)
  const [reviews, setReviews] = useState<(Review & { user?: { full_name: string } })[]>([])
  const [loading, setLoading] = useState(true)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [bookingData, setBookingData] = useState({
    checkIn: '',
    checkOut: '',
    guests: 1,
  })
  const [bookingLoading, setBookingLoading] = useState(false)
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    comment: '',
  })
  const [reviewLoading, setReviewLoading] = useState(false)

  useEffect(() => {
    if (id) {
      fetchApartmentDetails()
      fetchReviews()
    }
  }, [id])

  const fetchApartmentDetails = async () => {
    try {
      const { data, error } = await supabase
        .from('apartments')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error
      setApartment(data)
    } catch (error: any) {
      toast.error('خطأ في تحميل تفاصيل الشقة')
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchReviews = async () => {
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select(`
          *,
          user:profiles(full_name)
        `)
        .eq('apartment_id', id)
        .order('created_at', { ascending: false })

      if (error) throw error
      setReviews(data)
    } catch (error: any) {
      console.error('Error fetching reviews:', error)
    }
  }

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user) {
      toast.error('يجب تسجيل الدخول أولاً')
      navigate('/login')
      return
    }

    if (!apartment || apartment.listing_type !== 'rent') {
      toast.error('هذه الشقة غير متاحة للحجز')
      return
    }

    const checkInDate = new Date(bookingData.checkIn)
    const checkOutDate = new Date(bookingData.checkOut)
    const nights = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24))
    const totalPrice = nights * apartment.price_per_night

    setBookingLoading(true)
    try {
      const { error } = await supabase
        .from('bookings')
        .insert({
          apartment_id: apartment.id,
          user_id: user.id,
          check_in_date: bookingData.checkIn,
          check_out_date: bookingData.checkOut,
          guests_count: bookingData.guests,
          total_price: totalPrice,
          status: 'pending'
        })

      if (error) throw error
      
      toast.success('تم الحجز بنجاح!')
      setBookingData({ checkIn: '', checkOut: '', guests: 1 })
    } catch (error: any) {
      toast.error('خطأ في الحجز')
      console.error('Error:', error)
    } finally {
      setBookingLoading(false)
    }
  }

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user) {
      toast.error('يجب تسجيل الدخول أولاً')
      return
    }

    setReviewLoading(true)
    try {
      const { error } = await supabase
        .from('reviews')
        .insert({
          apartment_id: id,
          user_id: user.id,
          rating: reviewForm.rating,
          comment: reviewForm.comment,
        })

      if (error) throw error
      
      toast.success('تم إضافة التقييم بنجاح!')
      setReviewForm({ rating: 5, comment: '' })
      fetchReviews()
    } catch (error: any) {
      toast.error('خطأ في إضافة التقييم')
      console.error('Error:', error)
    } finally {
      setReviewLoading(false)
    }
  }

  const averageRating = reviews.length > 0 
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
    : 0

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!apartment) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">الشقة غير موجودة</h2>
          <button
            onClick={() => navigate('/')}
            className="text-blue-600 hover:text-blue-800"
          >
            العودة للصفحة الرئيسية
          </button>
        </div>
      </div>
    )
  }

  const images = apartment.images?.length > 0 ? apartment.images : ['https://img-wrapper.vercel.app/image?url=https://img-wrapper.vercel.app/image?url=https://img-wrapper.vercel.app/image?url=https://img-wrapper.vercel.app/image?url=https://placehold.co/800x600']

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center space-x-2 space-x-reverse text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>العودة</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Images and Details */}
          <div className="lg:col-span-2">
            {/* Image Gallery */}
            <div className="mb-6">
              <div className="relative">
                <img
                  src={images[currentImageIndex]}
                  alt={apartment.title}
                  className="w-full h-96 object-cover rounded-lg"
                />
                <div className="absolute top-4 right-4 bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                  {apartment.listing_type === 'rent' ? 'للإيجار' : 'للبيع'}
                </div>
                <button className="absolute top-4 left-4 bg-white p-2 rounded-full shadow-md hover:bg-gray-50">
                  <Heart className="h-5 w-5 text-gray-600" />
                </button>
              </div>
              
              {images.length > 1 && (
                <div className="flex space-x-2 space-x-reverse mt-4">
                  {images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`w-20 h-20 rounded-md overflow-hidden ${
                        index === currentImageIndex ? 'ring-2 ring-blue-600' : ''
                      }`}
                    >
                      <img
                        src={image}
                        alt={`${apartment.title} ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{apartment.title}</h1>
              
              <div className="flex items-center space-x-4 space-x-reverse text-gray-600 mb-4">
                <div className="flex items-center space-x-1 space-x-reverse">
                  <MapPin className="h-5 w-5" />
                  <span>{apartment.city} - {apartment.address}</span>
                </div>
              </div>

              <div className="flex items-center space-x-6 space-x-reverse text-gray-600 mb-6">
                <div className="flex items-center space-x-1 space-x-reverse">
                  <Bed className="h-5 w-5" />
                  <span>{apartment.bedrooms} غرف نوم</span>
                </div>
                <div className="flex items-center space-x-1 space-x-reverse">
                  <Bath className="h-5 w-5" />
                  <span>{apartment.bathrooms} حمام</span>
                </div>
                <div className="flex items-center space-x-1 space-x-reverse">
                  <Users className="h-5 w-5" />
                  <span>حتى {apartment.max_guests} ضيوف</span>
                </div>
                {apartment.area && (
                  <div className="flex items-center space-x-1 space-x-reverse">
                    <span>{apartment.area} م²</span>
                  </div>
                )}
              </div>

              {averageRating > 0 && (
                <div className="flex items-center space-x-2 space-x-reverse mb-6">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, index) => (
                      <Star
                        key={index}
                        className={`h-5 w-5 ${
                          index < Math.floor(averageRating)
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-gray-600">
                    {averageRating.toFixed(1)} ({reviews.length} تقييم)
                  </span>
                </div>
              )}

              <div className="prose max-w-none">
                <h3 className="text-xl font-semibold mb-3">الوصف</h3>
                <p className="text-gray-700 leading-relaxed">
                  {apartment.description || 'لا يوجد وصف متاح'}
                </p>
              </div>

              {apartment.amenities && apartment.amenities.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-xl font-semibold mb-3">المرافق</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {apartment.amenities.map((amenity, index) => (
                      <div key={index} className="bg-gray-100 px-3 py-2 rounded-md text-sm">
                        {amenity}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Reviews */}
            <div className="bg-white rounded-lg shadow-md p-6 mt-6">
              <h3 className="text-xl font-semibold mb-4">التقييمات</h3>
              
              {user && (
                <form onSubmit={handleReviewSubmit} className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <h4 className="text-lg font-medium mb-3">أضف تقييمك</h4>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      التقييم
                    </label>
                    <div className="flex space-x-1 space-x-reverse">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewForm(prev => ({ ...prev, rating: star }))}
                          className={`text-2xl ${
                            star <= reviewForm.rating ? 'text-yellow-400' : 'text-gray-300'
                          }`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      التعليق
                    </label>
                    <textarea
                      value={reviewForm.comment}
                      onChange={(e) => setReviewForm(prev => ({ ...prev, comment: e.target.value }))}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="شاركنا رأيك في الشقة..."
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={reviewLoading}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    {reviewLoading ? 'جاري الإضافة...' : 'إضافة التقييم'}
                  </button>
                </form>
              )}

              <div className="space-y-4">
                {reviews.length > 0 ? (
                  reviews.map((review) => (
                    <div key={review.id} className="border-b border-gray-200 pb-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2 space-x-reverse">
                          <span className="font-medium">{review.user?.full_name || 'مستخدم'}</span>
                          <div className="flex">
                            {[...Array(5)].map((_, index) => (
                              <Star
                                key={index}
                                className={`h-4 w-4 ${
                                  index < review.rating
                                    ? 'text-yellow-400 fill-current'
                                    : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <span className="text-sm text-gray-500">
                          {new Date(review.created_at).toLocaleDateString('ar-SA')}
                        </span>
                      </div>
                      {review.comment && (
                        <p className="text-gray-700">{review.comment}</p>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500">لا توجد تقييمات بعد</p>
                )}
              </div>
            </div>
          </div>

          {/* Booking Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-8">
              <div className="text-2xl font-bold text-blue-600 mb-4">
                {apartment.listing_type === 'rent' 
                  ? `${apartment.price_per_night.toFixed(0)} ج.م / ليلة`
                  : `${apartment.sale_price?.toFixed(0)} ج.م`
                }
              </div>

              {apartment.listing_type === 'rent' ? (
                <form onSubmit={handleBooking} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      تاريخ الوصول
                    </label>
                    <input
                      type="date"
                      value={bookingData.checkIn}
                      onChange={(e) => setBookingData(prev => ({ ...prev, checkIn: e.target.value }))}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      تاريخ المغادرة
                    </label>
                    <input
                      type="date"
                      value={bookingData.checkOut}
                      onChange={(e) => setBookingData(prev => ({ ...prev, checkOut: e.target.value }))}
                      min={bookingData.checkIn || new Date().toISOString().split('T')[0]}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      عدد الضيوف
                    </label>
                    <select
                      value={bookingData.guests}
                      onChange={(e) => setBookingData(prev => ({ ...prev, guests: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {Array.from({ length: apartment.max_guests }, (_, i) => i + 1).map(num => (
                        <option key={num} value={num}>
                          {num} {num === 1 ? 'ضيف' : 'ضيوف'}
                        </option>
                      ))}
                    </select>
                  </div>

                  {bookingData.checkIn && bookingData.checkOut && (
                    <div className="border-t pt-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm">السعر لكل ليلة:</span>
                        <span className="text-sm">{apartment.price_per_night.toFixed(0)} ج.م</span>
                      </div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm">عدد الليالي:</span>
                        <span className="text-sm">
                          {Math.ceil((new Date(bookingData.checkOut).getTime() - new Date(bookingData.checkIn).getTime()) / (1000 * 60 * 60 * 24))}
                        </span>
                      </div>
                      <div className="flex justify-between items-center font-bold">
                        <span>المجموع:</span>
                        <span>
                          {(Math.ceil((new Date(bookingData.checkOut).getTime() - new Date(bookingData.checkIn).getTime()) / (1000 * 60 * 60 * 24)) * apartment.price_per_night).toFixed(0)} ج.م
                        </span>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={bookingLoading}
                    className="w-full bg-blue-600 text-white py-3 rounded-md font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    {bookingLoading ? 'جاري الحجز...' : 'احجز الآن'}
                  </button>
                </form>
              ) : (
                <div className="space-y-4">
                  <button className="w-full bg-green-600 text-white py-3 rounded-md font-medium hover:bg-green-700 transition-colors">
                    استفسار عن الشراء
                  </button>
                  <button className="w-full border border-green-600 text-green-600 py-3 rounded-md font-medium hover:bg-green-50 transition-colors">
                    تواصل مع المالك
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ApartmentDetails
