import React, { useState } from 'react'
import { useForm, SubmitHandler } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { supabase, Article } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { UploadCloud } from 'lucide-react'

const articleSchema = z.object({
  title: z.string().min(5, 'العنوان يجب أن يكون 5 أحرف على الأقل'),
  content: z.string().min(20, 'المحتوى يجب أن يكون 20 حرف على الأقل'),
  excerpt: z.string().optional(),
  is_published: z.boolean().default(false),
})

type ArticleFormData = z.infer<typeof articleSchema>

interface ArticleFormProps {
  article?: Article
}

const ArticleForm: React.FC<ArticleFormProps> = ({ article }) => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(article?.image_url || null)

  const { register, handleSubmit, formState: { errors } } = useForm<ArticleFormData>({
    resolver: zodResolver(articleSchema),
    defaultValues: article || { is_published: false },
  })

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setImageFile(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }

  const uploadImage = async (): Promise<string | null> => {
    if (!imageFile) return article?.image_url || null

    const fileName = `${Date.now()}-${imageFile.name}`
    const { data, error } = await supabase.storage
      .from('article-images')
      .upload(fileName, imageFile)

    if (error) throw error

    const { data: { publicUrl } } = supabase.storage
      .from('article-images')
      .getPublicUrl(data.path)
    
    return publicUrl
  }

  const onSubmit: SubmitHandler<ArticleFormData> = async (data) => {
    if (!user) {
      toast.error('يجب أن تكون مسجلاً للدخول لإجراء هذه العملية')
      return
    }
    setLoading(true)
    try {
      const imageUrl = await uploadImage()
      
      const submissionData = {
        ...data,
        image_url: imageUrl,
        author_id: user.id,
      }

      if (article) {
        // Update
        const { error } = await supabase
          .from('articles')
          .update(submissionData)
          .eq('id', article.id)
        if (error) throw error
        toast.success('تم تحديث المقال بنجاح!')
      } else {
        // Create
        const { error } = await supabase
          .from('articles')
          .insert(submissionData)
        if (error) throw error
        toast.success('تمت إضافة المقال بنجاح!')
      }
      navigate('/admin/articles')
    } catch (error: any) {
      toast.error(error.message || 'حدث خطأ ما')
      console.error('Form submission error:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 bg-white p-8 rounded-lg shadow">
      <div>
        <label className="block text-sm font-medium text-gray-700">العنوان</label>
        <input {...register('title')} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
        {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">المحتوى</label>
        <textarea {...register('content')} rows={10} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
        {errors.content && <p className="text-red-500 text-xs mt-1">{errors.content.message}</p>}
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700">مقتطف (اختياري)</label>
        <textarea {...register('excerpt')} rows={3} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">الصورة الرئيسية</label>
        <div className="mt-2 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
          <div className="space-y-1 text-center">
            {imagePreview ? (
              <img src={imagePreview} alt="preview" className="mx-auto h-32 w-auto object-cover rounded-md" />
            ) : (
              <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
            )}
            <div className="flex text-sm text-gray-600">
              <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none">
                <span>{imagePreview ? 'تغيير الصورة' : 'اختر ملف للرفع'}</span>
                <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleImageChange} accept="image/*" />
              </label>
            </div>
            <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
          </div>
        </div>
      </div>

      <div className="flex items-start">
        <div className="flex items-center h-5">
          <input
            id="is_published"
            {...register('is_published')}
            type="checkbox"
            className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300 rounded"
          />
        </div>
        <div className="mr-3 text-sm">
          <label htmlFor="is_published" className="font-medium text-gray-700">
            نشر المقال؟
          </label>
          <p className="text-gray-500">سيظهر المقال للعامة عند تحديد هذا الخيار.</p>
        </div>
      </div>

      <div className="flex justify-end space-x-3 space-x-reverse">
        <button type="button" onClick={() => navigate('/admin/articles')} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300">
          إلغاء
        </button>
        <button type="submit" disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50">
          {loading ? 'جاري الحفظ...' : (article ? 'حفظ التعديلات' : 'إضافة مقال')}
        </button>
      </div>
    </form>
  )
}

export default ArticleForm
