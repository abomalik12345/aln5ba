import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '../contexts/AuthContext'
import { User, Mail, Phone, Calendar, Edit2, Save, X } from 'lucide-react'

const Profile: React.FC = () => {
  const { user, profile, updateProfile } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [editData, setEditData] = useState({
    full_name: profile?.full_name || '',
    phone: profile?.phone || '',
  })
  const [loading, setLoading] = useState(false)

  const handleSave = async () => {
    setLoading(true)
    try {
      await updateProfile(editData)
      setIsEditing(false)
    } catch (error) {
      console.error('Update error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    setEditData({
      full_name: profile?.full_name || '',
      phone: profile?.phone || '',
    })
    setIsEditing(false)
  }

  if (!user || !profile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">يجب تسجيل الدخول أولاً</h2>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="bg-white rounded-lg shadow-lg overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-800 px-8 py-12">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4 space-x-reverse">
                <div className="bg-white p-4 rounded-full">
                  <User className="h-12 w-12 text-blue-600" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white">
                    {profile.full_name || 'المستخدم'}
                  </h1>
                  <p className="text-blue-100">{profile.email}</p>
                  <div className="flex items-center space-x-2 space-x-reverse text-blue-100 mt-1">
                    <span className={`px-2 py-1 rounded text-xs ${
                      profile.role === 'admin' 
                        ? 'bg-yellow-500 text-yellow-900' 
                        : 'bg-blue-500 text-blue-100'
                    }`}>
                      {profile.role === 'admin' ? 'مشرف' : 'مستخدم'}
                    </span>
                  </div>
                </div>
              </div>
              
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="bg-white text-blue-600 px-4 py-2 rounded-md hover:bg-gray-50 transition-colors flex items-center space-x-2 space-x-reverse"
                >
                  <Edit2 className="h-4 w-4" />
                  <span>تعديل</span>
                </button>
              ) : (
                <div className="flex space-x-2 space-x-reverse">
                  <button
                    onClick={handleSave}
                    disabled={loading}
                    className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors flex items-center space-x-2 space-x-reverse disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" />
                    <span>{loading ? 'جاري الحفظ...' : 'حفظ'}</span>
                  </button>
                  <button
                    onClick={handleCancel}
                    className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition-colors flex items-center space-x-2 space-x-reverse"
                  >
                    <X className="h-4 w-4" />
                    <span>إلغاء</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Profile Information */}
          <div className="px-8 py-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              المعلومات الشخصية
            </h2>

            <div className="space-y-6">
              {/* Full Name */}
              <div className="flex items-center space-x-4 space-x-reverse">
                <User className="h-5 w-5 text-gray-400" />
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    الاسم الكامل
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editData.full_name}
                      onChange={(e) => setEditData(prev => ({ ...prev, full_name: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="أدخل اسمك الكامل"
                    />
                  ) : (
                    <p className="text-gray-900">{profile.full_name || 'غير محدد'}</p>
                  )}
                </div>
              </div>

              {/* Email */}
              <div className="flex items-center space-x-4 space-x-reverse">
                <Mail className="h-5 w-5 text-gray-400" />
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    البريد الإلكتروني
                  </label>
                  <p className="text-gray-900">{profile.email}</p>
                  <p className="text-xs text-gray-500">لا يمكن تغيير البريد الإلكتروني</p>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-center space-x-4 space-x-reverse">
                <Phone className="h-5 w-5 text-gray-400" />
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    رقم الهاتف
                  </label>
                  {isEditing ? (
                    <input
                      type="tel"
                      value={editData.phone}
                      onChange={(e) => setEditData(prev => ({ ...prev, phone: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="+966 50 123 4567"
                    />
                  ) : (
                    <p className="text-gray-900">{profile.phone || 'غير محدد'}</p>
                  )}
                </div>
              </div>

              {/* Registration Date */}
              <div className="flex items-center space-x-4 space-x-reverse">
                <Calendar className="h-5 w-5 text-gray-400" />
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    تاريخ التسجيل
                  </label>
                  <p className="text-gray-900">
                    {new Date(profile.created_at).toLocaleDateString('ar-SA')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Account Statistics */}
          <div className="bg-gray-50 px-8 py-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              إحصائيات الحساب
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">0</div>
                <div className="text-sm text-gray-600">الحجوزات</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">0</div>
                <div className="text-sm text-gray-600">التقييمات</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">0</div>
                <div className="text-sm text-gray-600">الشقق المفضلة</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {profile.role === 'admin' ? '∞' : '0'}
                </div>
                <div className="text-sm text-gray-600">الصلاحيات</div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default Profile
