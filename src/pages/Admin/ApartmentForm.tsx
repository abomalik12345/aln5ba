import React, { useState } from 'react'
import { useForm, SubmitHandler } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { supabase, Apartment } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { UploadCloud } from 'lucide-react'

const apartmentSchema = z.object({
  title: z.string().min(5, 'العنوان يجب أن يكون 5 أحرف على الأقل'),
  description: z.string().optional(),
  price_per_night: z.number().min(0, 'السعر يجب أن يكون رقماً موجباً'),
  sale_price: z.number().min(0, 'السعر يجب أن يكون رقماً موجباً').optional().nullable(),
  listing_type: z.enum(['rent', 'sale']),
  bedrooms: z.number().int().min(1, 'يجب تحديد عدد الغرف'),
  bathrooms: z.number().int().min(1, 'يجب تحديد عدد الحمامات'),
  max_guests: z.number().int().min(1, 'يجب تحديد عدد الضيوف'),
  area: z.number().min(0, 'المساحة يجب أن تكون رقماً موجباً').optional().nullable(),
  address: z.string().min(5, 'العنوان يجب أن يكون 5 أحرف على الأقل'),
  city: z.string().default('أسوان'),
  amenities: z.string().optional(),
})

type ApartmentFormData = z.infer<typeof apartmentSchema>

interface ApartmentFormProps {
  apartment?: Apartment
}

const ApartmentForm: React.FC<ApartmentFormProps> = ({ apartment }) => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [imageFiles, setImageFiles] = useState<File[]>([])
  const [imagePreviews, setImagePreviews] = useState<string[]>(apartment?.images || [])

  const { register, handleSubmit, watch, formState: { errors } } = useForm<ApartmentFormData>({
    resolver: zodResolver(apartmentSchema),
    defaultValues: {
      ...apartment,
      amenities: apartment?.amenities?.join(', '),
    } || { listing_type: 'rent', city: 'أسوان' },
  })

  const listingType = watch('listing_type')

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files)
      setImageFiles(files)
      const previews = files.map(file => URL.createObjectURL(file))
      setImagePreviews(previews)
    }
  }

  const uploadImages = async (): Promise<string[]> => {
    if (imageFiles.length === 0) return apartment?.images || []

    const uploadPromises = imageFiles.map(async (file) => {
      const fileName = `${Date.now()}-${file.name}`
      const { data, error } = await supabase.storage
        .from('apartment-images')
        .upload(fileName, file)

      if (error) throw error

      const { data: { publicUrl } } = supabase.storage
        .from('apartment-images')
        .getPublicUrl(data.path)
      
      return publicUrl
    })

    return Promise.all(uploadPromises)
  }

  const onSubmit: SubmitHandler<ApartmentFormData> = async (data) => {
    if (!user) {
      toast.error('يجب أن تكون مسجلاً للدخول لإجراء هذه العملية')
      return
    }
    setLoading(true)
    try {
      const imageUrls = await uploadImages()
      const amenitiesArray = data.amenities?.split(',').map(a => a.trim()).filter(Boolean) || []

      const submissionData = {
        ...data,
        images: imageUrls,
        amenities: amenitiesArray,
        sale_price: listingType === 'sale' ? data.sale_price : null,
        price_per_night: listingType === 'rent' ? data.price_per_night : 0,
        owner_id: user.id, // This is the fix
      }

      if (apartment) {
        // Update
        const { error } = await supabase
          .from('apartments')
          .update(submissionData)
          .eq('id', apartment.id)
        if (error) throw error
        toast.success('تم تحديث الشقة بنجاح!')
      } else {
        // Create
        const { error } = await supabase
          .from('apartments')
          .insert(submissionData)
        if (error) throw error
        toast.success('تمت إضافة الشقة بنجاح!')
      }
      navigate('/admin/apartments')
    } catch (error: any) {
      toast.error(error.message || 'حدث خطأ ما')
      console.error('Form submission error:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 bg-white p-8 rounded-lg shadow">
      {/* Form fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">العنوان</label>
          <input {...register('title')} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
          {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">نوع العرض</label>
          <select {...register('listing_type')} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm">
            <option value="rent">إيجار</option>
            <option value="sale">بيع</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">الوصف</label>
        <textarea {...register('description')} rows={4} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {listingType === 'rent' ? (
          <div>
            <label className="block text-sm font-medium text-gray-700">السعر / ليلة (ج.م)</label>
            <input type="number" {...register('price_per_night', { valueAsNumber: true })} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
            {errors.price_per_night && <p className="text-red-500 text-xs mt-1">{errors.price_per_night.message}</p>}
          </div>
        ) : (
          <div>
            <label className="block text-sm font-medium text-gray-700">سعر البيع (ج.م)</label>
            <input type="number" {...register('sale_price', { valueAsNumber: true })} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
            {errors.sale_price && <p className="text-red-500 text-xs mt-1">{errors.sale_price.message}</p>}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">غرف النوم</label>
          <input type="number" {...register('bedrooms', { valueAsNumber: true })} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
          {errors.bedrooms && <p className="text-red-500 text-xs mt-1">{errors.bedrooms.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">الحمامات</label>
          <input type="number" {...register('bathrooms', { valueAsNumber: true })} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
          {errors.bathrooms && <p className="text-red-500 text-xs mt-1">{errors.bathrooms.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">أقصى عدد للضيوف</label>
          <input type="number" {...register('max_guests', { valueAsNumber: true })} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
          {errors.max_guests && <p className="text-red-500 text-xs mt-1">{errors.max_guests.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">المساحة (م²)</label>
          <input type="number" {...register('area', { valueAsNumber: true })} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
          {errors.area && <p className="text-red-500 text-xs mt-1">{errors.area.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">العنوان التفصيلي</label>
          <input {...register('address')} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
          {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">المرافق (افصل بينها بفاصلة)</label>
          <input {...register('amenities')} placeholder="تكييف, واي فاي, شاشة تلفزيون" className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
        </div>
      </div>

      {/* Image Upload */}
      <div>
        <label className="block text-sm font-medium text-gray-700">الصور</label>
        <div className="mt-2 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
          <div className="space-y-1 text-center">
            <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
            <div className="flex text-sm text-gray-600">
              <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none">
                <span>اختر ملفات للرفع</span>
                <input id="file-upload" name="file-upload" type="file" className="sr-only" multiple onChange={handleImageChange} accept="image/*" />
              </label>
            </div>
            <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
          </div>
        </div>
        {imagePreviews.length > 0 && (
          <div className="mt-4 grid grid-cols-3 md:grid-cols-5 gap-4">
            {imagePreviews.map((src, index) => (
              <div key={index} className="relative">
                <img src={src} alt="preview" className="h-24 w-full object-cover rounded-md" />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end space-x-3 space-x-reverse">
        <button type="button" onClick={() => navigate('/admin/apartments')} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300">
          إلغاء
        </button>
        <button type="submit" disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50">
          {loading ? 'جاري الحفظ...' : (apartment ? 'حفظ التعديلات' : 'إضافة شقة')}
        </button>
      </div>
    </form>
  )
}

export default ApartmentForm
