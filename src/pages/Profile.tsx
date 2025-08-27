import React, { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../contexts/AuthContext'
import { User, Shield, Briefcase } from 'lucide-react'

import ProfileInfo from './Profile/ProfileInfo'
import MyBookings from './Profile/MyBookings'
import SecuritySettings from './Profile/SecuritySettings'

type Tab = 'info' | 'bookings' | 'security'

const Profile: React.FC = () => {
  const { user, profile, loading: authLoading } = useAuth()
  const [activeTab, setActiveTab] = useState<Tab>('info')

  const tabs = [
    { id: 'info', name: 'المعلومات الشخصية', icon: User },
    { id: 'bookings', name: 'حجوزاتي', icon: Briefcase },
    { id: 'security', name: 'الأمان', icon: Shield },
  ]

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!user || !profile) {
    return <Navigate to="/login" replace />
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'info':
        return <ProfileInfo />
      case 'bookings':
        return <MyBookings />
      case 'security':
        return <SecuritySettings />
      default:
        return <ProfileInfo />
    }
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="lg:grid lg:grid-cols-12 lg:gap-x-5">
          {/* Sidebar Navigation */}
          <aside className="py-6 px-2 sm:px-6 lg:py-0 lg:px-0 lg:col-span-3">
            <nav className="space-y-1 bg-white rounded-lg shadow-md p-4">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as Tab)}
                  className={`w-full group flex items-center px-3 py-2 text-sm font-medium rounded-md text-right ${
                    activeTab === tab.id
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-900 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <tab.icon
                    className={`ml-3 flex-shrink-0 h-6 w-6 ${
                      activeTab === tab.id
                        ? 'text-blue-600'
                        : 'text-gray-400 group-hover:text-gray-500'
                    }`}
                  />
                  <span className="truncate">{tab.name}</span>
                </button>
              ))}
            </nav>
          </aside>

          {/* Main Content */}
          <div className="space-y-6 sm:px-6 lg:px-0 lg:col-span-9">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {renderContent()}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile
