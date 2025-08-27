import React, { useState } from 'react'
import { Routes, Route, Link, useLocation, Navigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { 
  LayoutDashboard, 
  Building2, 
  Calendar, 
  BookOpen, 
  Users,
  Menu,
  X
} from 'lucide-react'

import AdminOverview from './AdminOverview'
import AdminApartments from './AdminApartments'
import AdminBookings from './AdminBookings'
import AdminArticles from './AdminArticles'
import AdminUsers from './AdminUsers'
import AdminAddApartment from './AdminAddApartment'
import AdminEditApartment from './AdminEditApartment'
import AdminAddArticle from './AdminAddArticle'
import AdminEditArticle from './AdminEditArticle'

const AdminDashboard: React.FC = () => {
  const { profile, loading } = useAuth()
  const location = useLocation()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
    </div>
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

  const SidebarContent = () => (
    <>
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
                onClick={() => setIsSidebarOpen(false)}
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
    </>
  )

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="flex">
        {/* Mobile Sidebar */}
        <div className={`fixed inset-0 z-40 flex lg:hidden transition-transform duration-300 ${isSidebarOpen ? '' : '-translate-x-full'}`}>
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white shadow-xl">
            <div className="absolute top-0 left-0 -ml-12 pt-2">
              <button
                type="button"
                className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                onClick={() => setIsSidebarOpen(false)}
              >
                <X className="h-6 w-6 text-white" />
              </button>
            </div>
            <SidebarContent />
          </div>
          <div className="w-14 flex-shrink-0" aria-hidden="true"></div>
        </div>

        {/* Desktop Sidebar */}
        <div className="hidden lg:flex lg:flex-shrink-0">
          <div className="flex flex-col w-64">
            <div className="flex flex-col h-0 flex-1 bg-white shadow-lg">
              <SidebarContent />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          <div className="lg:hidden p-4 border-b bg-white">
            <button
              type="button"
              className="px-4 text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
          <main className="flex-1">
            <div className="p-4 sm:p-8">
              <Routes>
                <Route path="/" element={<AdminOverview />} />
                <Route path="/apartments" element={<AdminApartments />} />
                <Route path="/apartments/new" element={<AdminAddApartment />} />
                <Route path="/apartments/edit/:id" element={<AdminEditApartment />} />
                <Route path="/bookings" element={<AdminBookings />} />
                <Route path="/articles" element={<AdminArticles />} />
                <Route path="/articles/new" element={<AdminAddArticle />} />
                <Route path="/articles/edit/:id" element={<AdminEditArticle />} />
                <Route path="/users" element={<AdminUsers />} />
              </Routes>
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
