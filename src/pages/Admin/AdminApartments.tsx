import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { supabase, Apartment } from '../../lib/supabase'
import { Plus, Edit, Trash2, Search, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'

const AdminApartments: React.FC = () => {
  const [apartments, setApartments] = useState<Apartment[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'rent' | 'sale'>('all')

  useEffect(() => {
    fetchApartments()
  }, [])

  const fetchApartments = async () => {
    try {
      const { data, error } = await supabase
        .from('apartments')
        .select('*')
        .order('created_at', { ascending: false })
      if (error) throw error
      setApartments(data || [])
    } catch (error: any) {
      toast.error('خطأ في تحميل الشقق')
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذه الشقة؟ هذا الإجراء لا يمكن التراجع عنه.')) return
    try {
      // First, delete associated images from storage
      const { data: apartmentToDelete } = await supabase.from('apartments').select('images').eq('id', id).single();
      if (apartmentToDelete?.images && apartmentToDelete.images.length > 0) {
        const fileNames = apartmentToDelete.images.map(url => url.substring(url.lastIndexOf('/') + 1));
        await supabase.storage.from('apartment-images').remove(fileNames);
      }

      // Then, delete the apartment record
      const { error } = await supabase
        .from('apartments')
        .delete()
        .eq('id', id)
      if (error) throw error
      setApartments(prev => prev.filter(apt => apt.id !== id))
      toast.success('تم حذف الشقة بنجاح')
    } catch (error: any) {
      toast.error('خطأ في حذف الشقة')
      console.error('Error:', error)
    }
  }

  const togglePublished = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('apartments')
        .update({ is_published: !currentStatus })
        .eq('id', id)
      if (error) throw error
      setApartments(prev => 
        prev.map(apt => 
          apt.id === id ? { ...apt, is_published: !currentStatus } : apt
        )
      )
      toast.success(!currentStatus ? 'تم نشر الشقة' : 'تم إخفاء الشقة')
    } catch (error: any) {
      toast.error('خطأ في تحديث حالة النشر')
      console.error('Error:', error)
    }
  }

  const filteredApartments = apartments.filter(apartment => {
    const matchesSearch = apartment.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         apartment.city.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = filterType === 'all' || apartment.listing_type === filterType
    return matchesSearch && matchesType
  })

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="animate-pulse">
            <div className="bg-gray-200 h-8 w-48 rounded mb-4"></div>
            <div className="bg-gray-200 h-4 w-64 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">إدارة الشقق</h1>
          <p className="text-gray-600 mt-2">إدارة جميع الشقق المعروضة على المنصة</p>
        </div>
        <Link to="/admin/apartments/new" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors flex items-center space-x-2 space-x-reverse">
          <Plus className="h-5 w-5" />
          <span>إضافة شقة جديدة</span>
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="البحث في الشقق..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pr-10 pl-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as 'all' | 'rent' | 'sale')}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">جميع الأنواع</option>
            <option value="rent">للإيجار</option>
            <option value="sale">للبيع</option>
          </select>
          <div className="text-sm text-gray-600 flex items-center">
            المجموع: {filteredApartments.length} شقة
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">الشقة</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">النوع</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">السعر</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">المدينة</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">الحالة</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredApartments.map((apartment) => (
                <motion.tr key={apartment.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-12 w-12">
                        <img className="h-12 w-12 rounded-lg object-cover" src={apartment.images?.[0] || 'https://img-wrapper.vercel.app/image?url=https://img-wrapper.vercel.app/image?url=https://placehold.co/100x100'} alt={apartment.title} />
                      </div>
                      <div className="mr-4">
                        <div className="text-sm font-medium text-gray-900 line-clamp-1">{apartment.title}</div>
                        <div className="text-sm text-gray-500">{apartment.bedrooms} غرف • {apartment.bathrooms} حمام</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${apartment.listing_type === 'rent' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                      {apartment.listing_type === 'rent' ? 'للإيجار' : 'للبيع'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {apartment.listing_type === 'rent' ? `${apartment.price_per_night.toFixed(0)} ج.م / ليلة` : `${apartment.sale_price?.toFixed(0)} ج.م`}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{apartment.city}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button onClick={() => togglePublished(apartment.id, apartment.is_published)} className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${apartment.is_published ? 'bg-green-100 text-green-800 hover:bg-green-200' : 'bg-red-100 text-red-800 hover:bg-red-200'}`}>
                      {apartment.is_published ? <Eye className="h-4 w-4 ml-1" /> : <EyeOff className="h-4 w-4 ml-1" />}
                      {apartment.is_published ? 'منشور' : 'غير منشور'}
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <Link to={`/admin/apartments/edit/${apartment.id}`} className="text-blue-600 hover:text-blue-900"><Edit className="h-5 w-5" /></Link>
                      <button onClick={() => handleDelete(apartment.id)} className="text-red-600 hover:text-red-900"><Trash2 className="h-5 w-5" /></button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default AdminApartments
