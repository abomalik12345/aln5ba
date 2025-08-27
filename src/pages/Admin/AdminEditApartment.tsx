import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase, Apartment } from '../../lib/supabase'
import ApartmentForm from './ApartmentForm'
import toast from 'react-hot-toast'

const AdminEditApartment: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [apartment, setApartment] = useState<Apartment | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchApartment = async () => {
      if (!id) {
        navigate('/admin/apartments')
        return
      }
      try {
        const { data, error } = await supabase
          .from('apartments')
          .select('*')
          .eq('id', id)
          .single()

        if (error || !data) throw error || new Error('Apartment not found')
        setApartment(data)
      } catch (error) {
        toast.error('لم يتم العثور على الشقة')
        navigate('/admin/apartments')
      } finally {
        setLoading(false)
      }
    }
    fetchApartment()
  }, [id, navigate])

  if (loading) {
    return <div>جاري تحميل بيانات الشقة...</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">تعديل الشقة</h1>
        <p className="text-gray-600 mt-2">تعديل بيانات الشقة "{apartment?.title}"</p>
      </div>
      {apartment && <ApartmentForm apartment={apartment} />}
    </div>
  )
}

export default AdminEditApartment
