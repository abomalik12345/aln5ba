import React, { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { Edit2, Save, X, User, Mail, Phone, Calendar } from 'lucide-react'

const ProfileInfo: React.FC = () => {
  const { profile, updateProfile } = useAuth()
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

  if (!profile) return null

  return (
    <div className="bg-white shadow-md rounded-lg">
      <div className="px-4 py-5 sm:px-6 border-b border-gray-200 flex justify-between items-center">
        <h3 className="text-lg leading-6 font-medium text-gray-900">
          الملف الشخصي
        </h3>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="bg-blue-600 text-white px-3 py-1 rounded-md text-sm hover:bg-blue-700 flex items-center space-x-2 space-x-reverse"
          >
            <Edit2 className="h-4 w-4" />
            <span>تعديل</span>
          </button>
        ) : (
          <div className="flex space-x-2 space-x-reverse">
            <button
              onClick={handleSave}
              disabled={loading}
              className="bg-green-600 text-white px-3 py-1 rounded-md text-sm hover:bg-green-700 flex items-center space-x-2 space-x-reverse disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              <span>{loading ? 'جاري الحفظ...' : 'حفظ'}</span>
            </button>
            <button
              onClick={handleCancel}
              className="bg-gray-600 text-white px-3 py-1 rounded-md text-sm hover:bg-gray-700 flex items-center space-x-2 space-x-reverse"
            >
              <X className="h-4 w-4" />
              <span>إلغاء</span>
            </button>
          </div>
        )}
      </div>
      <div className="px-4 py-5 sm:p-6">
        <dl className="space-y-6">
          <div className="flex items-center space-x-4 space-x-reverse">
            <User className="h-5 w-5 text-gray-400" />
            <div className="flex-1">
              <dt className="text-sm font-medium text-gray-500">الاسم الكامل</dt>
              {isEditing ? (
                <input
                  type="text"
                  value={editData.full_name}
                  onChange={(e) => setEditData(prev => ({ ...prev, full_name: e.target.value }))}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              ) : (
                <dd className="mt-1 text-sm text-gray-900">{profile.full_name || 'غير محدد'}</dd>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-4 space-x-reverse">
            <Mail className="h-5 w-5 text-gray-400" />
            <div className="flex-1">
              <dt className="text-sm font-medium text-gray-500">البريد الإلكتروني</dt>
              <dd className="mt-1 text-sm text-gray-900">{profile.email}</dd>
            </div>
          </div>

          <div className="flex items-center space-x-4 space-x-reverse">
            <Phone className="h-5 w-5 text-gray-400" />
            <div className="flex-1">
              <dt className="text-sm font-medium text-gray-500">رقم الهاتف</dt>
              {isEditing ? (
                <input
                  type="tel"
                  value={editData.phone}
                  onChange={(e) => setEditData(prev => ({ ...prev, phone: e.target.value }))}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              ) : (
                <dd className="mt-1 text-sm text-gray-900">{profile.phone || 'غير محدد'}</dd>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-4 space-x-reverse">
            <Calendar className="h-5 w-5 text-gray-400" />
            <div className="flex-1">
              <dt className="text-sm font-medium text-gray-500">تاريخ التسجيل</dt>
              <dd className="mt-1 text-sm text-gray-900">{new Date(profile.created_at).toLocaleDateString('ar-SA')}</dd>
            </div>
          </div>
        </dl>
      </div>
    </div>
  )
}

export default ProfileInfo
