import React from 'react'
import { Routes, Route, Link, useLocation, Navigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { 
  LayoutDashboard, 
  Building2, 
  Calendar, 
  BookOpen, 
  Users, 
} from 'lucide-react'

import AdminOverview from './AdminOverview'
import AdminApartments from './AdminApartments'
import AdminBookings from './AdminBookings'
import AdminArticles from './AdminArticles'
import AdminUsers from './AdminUsers'
import AdminAddApartment from './AdminAddApartment'
import AdminEditApartment from './AdminEditApartment'

const AdminDashboard: React.FC = () => {
  const { profile, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">جاري التحميل...</div>
  }

  if (!profile || profile.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  const menuItems = [
    { name: 'نظرة عامة', href: '/admin', icon: LayoutDashboard, exact: true },
    { name: 'الشقق', href: '/admin/apartments', icon: Building2 },
    { name: 'الحجوزات', href: '/admin/bookings', icon: Calendar },
    { name: 'المقالات', href: '/admin/articles', icon: BookOpen },
    { name: 'المستخدمين', href: '/admin/users', icon: Users },
  ]

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-white shadow-lg h-screen sticky top-0">
          <div className="p-6 border-b">
            <h2 className="text-xl font-bold text-gray-900">لوحة التحكم</h2>
            <p className="text-sm text-gray-600">مرحباً {profile.full_name}</p>
          </div>
          
          <nav className="mt-6">
            <div className="px-3">
              {menuItems.map((item) => {
                const isActive = item.exact 
                  ? location.pathname === item.href
                  : location.pathname.startsWith(item.href)
                
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`flex items-center space-x-3 space-x-reverse px-3 py-2 rounded-md text-sm font-medium mb-1 transition-colors ${
                      isActive
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <item.icon className="h-5 w-5" />
                    <span>{item.name}</span>
                  </Link>
                )
              })}
            </div>
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          <div className="p-8">
            <Routes>
              <Route path="/" element={<AdminOverview />} />
              <Route path="/apartments" element={<AdminApartments />} />
              <Route path="/apartments/new" element={<AdminAddApartment />} />
              <Route path="/apartments/edit/:id" element={<AdminEditApartment />} />
              <Route path="/bookings" element={<AdminBookings />} />
              <Route path="/articles" element={<AdminArticles />} />
              <Route path="/users" element={<AdminUsers />} />
            </Routes>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
