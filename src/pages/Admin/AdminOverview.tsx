import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '../../lib/supabase'
import { Building2, Calendar, Users, BookOpen, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'

const AdminOverview: React.FC = () => {
  const [stats, setStats] = useState({
    totalApartments: 0,
    totalBookings: 0,
    totalUsers: 0,
    totalArticles: 0,
    recentBookings: 0,
    revenue: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    setLoading(true)
    try {
      const sevenDaysAgo = new Date()
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

      const [
        apartmentsCount,
        bookingsCount,
        usersCount,
        articlesCount,
        recentBookingsCount,
        bookingsData
      ] = await Promise.all([
        supabase.from('apartments').select('*', { count: 'exact', head: true }),
        supabase.from('bookings').select('*', { count: 'exact', head: true }),
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('articles').select('*', { count: 'exact', head: true }),
        supabase.from('bookings').select('*', { count: 'exact', head: true }).gte('created_at', sevenDaysAgo.toISOString()),
        supabase.from('bookings').select('total_price').eq('status', 'completed')
      ])

      if (apartmentsCount.error || bookingsCount.error || usersCount.error || articlesCount.error || recentBookingsCount.error || bookingsData.error) {
        throw new Error('Failed to fetch stats')
      }

      const totalRevenue = bookingsData.data?.reduce((sum, booking) => sum + (booking.total_price || 0), 0) || 0

      setStats({
        totalApartments: apartmentsCount.count || 0,
        totalBookings: bookingsCount.count || 0,
        totalUsers: usersCount.count || 0,
        totalArticles: articlesCount.count || 0,
        recentBookings: recentBookingsCount.count || 0,
        revenue: totalRevenue
      })
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    { title: 'إجمالي الشقق', value: stats.totalApartments, icon: Building2, color: 'blue' },
    { title: 'إجمالي الحجوزات', value: stats.totalBookings, icon: Calendar, color: 'green' },
    { title: 'المستخدمين', value: stats.totalUsers, icon: Users, color: 'purple' },
    { title: 'المقالات', value: stats.totalArticles, icon: BookOpen, color: 'orange' },
    { title: 'حجوزات هذا الأسبوع', value: stats.recentBookings, icon: TrendingUp, color: 'cyan' },
    { title: 'إجمالي الإيرادات', value: `${stats.revenue.toFixed(0)} ج.م`, icon: TrendingUp, color: 'emerald' }
  ]

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, index) => (
            <div key={index} className="bg-white rounded-lg shadow p-6">
              <div className="animate-pulse">
                <div className="bg-gray-200 h-8 w-8 rounded mb-4"></div>
                <div className="bg-gray-200 h-4 w-20 rounded mb-2"></div>
                <div className="bg-gray-200 h-6 w-16 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">نظرة عامة</h1>
        <p className="text-gray-600 mt-2">مرحباً بك في لوحة التحكم</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="bg-white rounded-lg shadow p-6"
          >
            <div className="flex items-center justify-between">
              <div className={`bg-${stat.color}-100 p-3 rounded-full`}>
                <stat.icon className={`h-6 w-6 text-${stat.color}-600`} />
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">إجراءات سريعة</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link to="/admin/apartments/new" className="bg-blue-600 text-white px-4 py-3 rounded-md hover:bg-blue-700 transition-colors text-center">
            إضافة شقة جديدة
          </Link>
          <Link to="/admin/articles/new" className="bg-green-600 text-white px-4 py-3 rounded-md hover:bg-green-700 transition-colors text-center">
            إضافة مقال جديد
          </Link>
          <Link to="/admin/bookings" className="bg-purple-600 text-white px-4 py-3 rounded-md hover:bg-purple-700 transition-colors text-center">
            عرض الحجوزات
          </Link>
          <Link to="/admin/users" className="bg-orange-600 text-white px-4 py-3 rounded-md hover:bg-orange-700 transition-colors text-center">
            إدارة المستخدمين
          </Link>
        </div>
      </div>
    </div>
  )
}

export default AdminOverview
