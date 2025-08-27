import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '../../lib/supabase'
import { Building2, Calendar, Users, BookOpen, TrendingUp, TrendingDown } from 'lucide-react'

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
    try {
      // Fetch apartments count
      const { count: apartmentsCount } = await supabase
        .from('apartments')
        .select('*', { count: 'exact', head: true })

      // Fetch bookings count
      const { count: bookingsCount } = await supabase
        .from('bookings')
        .select('*', { count: 'exact', head: true })

      // Fetch users count
      const { count: usersCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })

      // Fetch articles count
      const { count: articlesCount } = await supabase
        .from('articles')
        .select('*', { count: 'exact', head: true })

      // Fetch recent bookings (last 7 days)
      const sevenDaysAgo = new Date()
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
      
      const { count: recentBookingsCount } = await supabase
        .from('bookings')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', sevenDaysAgo.toISOString())

      // Calculate total revenue
      const { data: bookingsData } = await supabase
        .from('bookings')
        .select('total_price')
        .eq('status', 'completed')

      const totalRevenue = bookingsData?.reduce((sum, booking) => sum + (booking.total_price || 0), 0) || 0

      setStats({
        totalApartments: apartmentsCount || 0,
        totalBookings: bookingsCount || 0,
        totalUsers: usersCount || 0,
        totalArticles: articlesCount || 0,
        recentBookings: recentBookingsCount || 0,
        revenue: totalRevenue
      })
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    {
      title: 'إجمالي الشقق',
      value: stats.totalApartments,
      icon: Building2,
      color: 'blue',
      change: '+12%'
    },
    {
      title: 'إجمالي الحجوزات',
      value: stats.totalBookings,
      icon: Calendar,
      color: 'green',
      change: '+8%'
    },
    {
      title: 'المستخدمين',
      value: stats.totalUsers,
      icon: Users,
      color: 'purple',
      change: '+15%'
    },
    {
      title: 'المقالات',
      value: stats.totalArticles,
      icon: BookOpen,
      color: 'orange',
      change: '+5%'
    },
    {
      title: 'حجوزات هذا الأسبوع',
      value: stats.recentBookings,
      icon: TrendingUp,
      color: 'cyan',
      change: '+23%'
    },
    {
      title: 'إجمالي الإيرادات',
      value: `${stats.revenue.toFixed(0)} ج.م`,
      icon: TrendingUp,
      color: 'emerald',
      change: '+18%'
    }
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
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">نظرة عامة</h1>
        <p className="text-gray-600 mt-2">مرحباً بك في لوحة التحكم</p>
      </div>

      {/* Stats Grid */}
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
              <div>
                <div className={`bg-${stat.color}-100 p-3 rounded-full`}>
                  <stat.icon className={`h-6 w-6 text-${stat.color}-600`} />
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <div className="flex items-center mt-2">
                  <TrendingUp className="h-4 w-4 text-green-500 ml-1" />
                  <span className="text-sm text-green-600">{stat.change}</span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">إجراءات سريعة</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button className="bg-blue-600 text-white px-4 py-3 rounded-md hover:bg-blue-700 transition-colors">
            إضافة شقة جديدة
          </button>
          <button className="bg-green-600 text-white px-4 py-3 rounded-md hover:bg-green-700 transition-colors">
            إضافة مقال جديد
          </button>
          <button className="bg-purple-600 text-white px-4 py-3 rounded-md hover:bg-purple-700 transition-colors">
            عرض الحجوزات
          </button>
          <button className="bg-orange-600 text-white px-4 py-3 rounded-md hover:bg-orange-700 transition-colors">
            إدارة المستخدمين
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">النشاط الأخير</h2>
        <div className="space-y-4">
          <div className="flex items-center space-x-3 space-x-reverse">
            <div className="bg-blue-100 p-2 rounded-full">
              <Building2 className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">تم إضافة شقة جديدة</p>
              <p className="text-xs text-gray-500">منذ ساعتين</p>
            </div>
          </div>
          <div className="flex items-center space-x-3 space-x-reverse">
            <div className="bg-green-100 p-2 rounded-full">
              <Calendar className="h-4 w-4 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">حجز جديد تم تأكيده</p>
              <p className="text-xs text-gray-500">منذ 4 ساعات</p>
            </div>
          </div>
          <div className="flex items-center space-x-3 space-x-reverse">
            <div className="bg-purple-100 p-2 rounded-full">
              <Users className="h-4 w-4 text-purple-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">مستخدم جديد سجل في الموقع</p>
              <p className="text-xs text-gray-500">منذ 6 ساعات</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminOverview
