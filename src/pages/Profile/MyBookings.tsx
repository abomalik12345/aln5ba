import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { supabase, Booking } from '../../lib/supabase'
import { Calendar, CheckCircle, Clock, XCircle, Home } from 'lucide-react'
import toast from 'react-hot-toast'

type BookingWithApartment = Booking & { apartment: { id: string; title: string; images: string[] } }

const MyBookings: React.FC = () => {
  const { user } = useAuth()
  const [bookings, setBookings] = useState<BookingWithApartment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchBookings = async () => {
      if (!user) return
      try {
        const { data, error } = await supabase
          .from('bookings')
          .select(`
            *,
            apartment:apartments (id, title, images)
          `)
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (error) throw error
        setBookings(data as BookingWithApartment[] || [])
      } catch (error) {
        toast.error('خطأ في تحميل الحجوزات')
      } finally {
        setLoading(false)
      }
    }
    fetchBookings()
  }, [user])

  const getStatusInfo = (status: Booking['status']) => {
    switch (status) {
      case 'pending': return { text: 'قيد الانتظار', color: 'yellow', icon: Clock }
      case 'confirmed': return { text: 'مؤكد', color: 'green', icon: CheckCircle }
      case 'cancelled': return { text: 'ملغي', color: 'red', icon: XCircle }
      case 'completed': return { text: 'مكتمل', color: 'blue', icon: CheckCircle }
      default: return { text: 'غير معروف', color: 'gray', icon: Clock }
    }
  }

  if (loading) {
    return (
      <div className="bg-white shadow-md rounded-lg p-6 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">جاري تحميل حجوزاتك...</p>
      </div>
    )
  }

  return (
    <div className="bg-white shadow-md rounded-lg">
      <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
        <h3 className="text-lg leading-6 font-medium text-gray-900">
          سجل الحجوزات
        </h3>
      </div>
      <div className="px-4 py-5 sm:p-6">
        {bookings.length === 0 ? (
          <div className="text-center py-12">
            <Home className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">لا توجد حجوزات</h3>
            <p className="mt-1 text-sm text-gray-500">لم تقم بأي حجوزات بعد.</p>
            <div className="mt-6">
              <Link
                to="/rent"
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
              >
                تصفح الشقق
              </Link>
            </div>
          </div>
        ) : (
          <ul className="space-y-4">
            {bookings.map((booking) => {
              const statusInfo = getStatusInfo(booking.status)
              return (
                <li key={booking.id} className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center space-x-3 space-x-reverse">
                      <img 
                        src={booking.apartment.images?.[0] || 'https://img-wrapper.vercel.app/image?url=https://img-wrapper.vercel.app/image?url=https://img-wrapper.vercel.app/image?url=https://img-wrapper.vercel.app/image?url=https://placehold.co/100x100'} 
                        alt={booking.apartment.title}
                        className="h-16 w-16 rounded-md object-cover"
                      />
                      <div>
                        <Link to={`/apartment/${booking.apartment.id}`} className="text-sm font-medium text-blue-600 hover:underline">
                          {booking.apartment.title}
                        </Link>
                        <div className="mt-1 flex items-center text-xs text-gray-500 space-x-2 space-x-reverse">
                          <Calendar className="h-4 w-4" />
                          <span>
                            {new Date(booking.check_in_date).toLocaleDateString('ar-SA')} - {new Date(booking.check_out_date).toLocaleDateString('ar-SA')}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 sm:mt-0 flex flex-col items-end">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${statusInfo.color}-100 text-${statusInfo.color}-800`}>
                        <statusInfo.icon className={`-ml-0.5 mr-1.5 h-4 w-4 text-${statusInfo.color}-600`} />
                        {statusInfo.text}
                      </span>
                      <p className="mt-2 text-sm font-bold text-gray-900">
                        {booking.total_price.toFixed(0)} ج.م
                      </p>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}

export default MyBookings
