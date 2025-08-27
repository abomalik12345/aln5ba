import React, { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { supabase, Booking } from '../../lib/supabase'
import { Search, CheckCircle, XCircle, Clock, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'
import Pagination from '../../components/Admin/Pagination'

type BookingWithDetails = Booking & {
  apartment?: { title: string }
  user?: { full_name: string, email: string }
}

const ITEMS_PER_PAGE = 10;

const AdminBookings: React.FC = () => {
  const [bookings, setBookings] = useState<BookingWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'confirmed' | 'cancelled' | 'completed'>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalItems, setTotalItems] = useState(0)

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true)
      const from = (currentPage - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;

      let query = supabase
        .from('bookings')
        .select(`*, apartment:apartments(title), user:profiles(full_name, email)`, { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(from, to);

      if (filterStatus !== 'all') {
        query = query.eq('status', filterStatus);
      }
      if (searchTerm) {
        query = query.or(`user.full_name.ilike.%${searchTerm}%,apartment.title.ilike.%${searchTerm}%`, { referencedTable: 'profiles' });
      }
      
      const { data, error, count } = await query;

      if (error) throw error
      setBookings(data || [])
      setTotalItems(count || 0)
    } catch (error: any) {
      toast.error('خطأ في تحميل الحجوزات')
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }, [currentPage, filterStatus, searchTerm])

  useEffect(() => {
    fetchBookings()
  }, [fetchBookings])

  const handleStatusChange = async (id: string, newStatus: Booking['status']) => {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ status: newStatus })
        .eq('id', id)
      
      if (error) throw error
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status: newStatus } : b))
      toast.success('تم تحديث حالة الحجز')
    } catch (error: any) {
      toast.error('خطأ في تحديث الحالة')
      console.error('Error:', error)
    }
  }

  const getStatusInfo = (status: Booking['status']) => {
    switch (status) {
      case 'pending': return { text: 'قيد الانتظار', color: 'yellow', icon: Clock }
      case 'confirmed': return { text: 'مؤكد', color: 'green', icon: CheckCircle }
      case 'cancelled': return { text: 'ملغي', color: 'red', icon: XCircle }
      case 'completed': return { text: 'مكتمل', color: 'blue', icon: CheckCircle }
      default: return { text: 'غير معروف', color: 'gray', icon: Clock }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">إدارة الحجوزات</h1>
          <p className="text-gray-600 mt-2">عرض وإدارة جميع حجوزات العملاء</p>
        </div>
        <button onClick={fetchBookings} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-50 transition-colors flex items-center space-x-2 space-x-reverse">
          <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
          <span>تحديث</span>
        </button>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="البحث بالاسم أو الشقة..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pr-10 pl-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value as any);
              setCurrentPage(1);
            }}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">جميع الحالات</option>
            <option value="pending">قيد الانتظار</option>
            <option value="confirmed">مؤكد</option>
            <option value="cancelled">ملغي</option>
            <option value="completed">مكتمل</option>
          </select>
          <div className="text-sm text-gray-600 flex items-center">
            المجموع: {totalItems} حجز
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">العميل</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">الشقة</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">التواريخ</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">السعر</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">الحالة</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">تغيير الحالة</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {bookings.map((booking) => {
                const statusInfo = getStatusInfo(booking.status)
                return (
                  <motion.tr key={booking.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{booking.user?.full_name}</div>
                      <div className="text-sm text-gray-500">{booking.user?.email}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{booking.apartment?.title}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div>من: {new Date(booking.check_in_date).toLocaleDateString('ar-SA')}</div>
                      <div>إلى: {new Date(booking.check_out_date).toLocaleDateString('ar-SA')}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{booking.total_price.toFixed(0)} ج.م</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-${statusInfo.color}-100 text-${statusInfo.color}-800`}>
                        <statusInfo.icon className={`h-4 w-4 ml-1 text-${statusInfo.color}-600`} />
                        {statusInfo.text}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <select
                        value={booking.status}
                        onChange={(e) => handleStatusChange(booking.id, e.target.value as Booking['status'])}
                        className="text-sm border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="pending">قيد الانتظار</option>
                        <option value="confirmed">تأكيد</option>
                        <option value="cancelled">إلغاء</option>
                        <option value="completed">إكمال</option>
                      </select>
                    </td>
                  </motion.tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <Pagination 
          currentPage={currentPage}
          totalPages={Math.ceil(totalItems / ITEMS_PER_PAGE)}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  )
}

export default AdminBookings
