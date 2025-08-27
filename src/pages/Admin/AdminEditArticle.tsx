import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase, Article } from '../../lib/supabase'
import ArticleForm from './ArticleForm'
import toast from 'react-hot-toast'

const AdminEditArticle: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [article, setArticle] = useState<Article | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchArticle = async () => {
      if (!id) {
        navigate('/admin/articles')
        return
      }
      try {
        const { data, error } = await supabase
          .from('articles')
          .select('*')
          .eq('id', id)
          .single()

        if (error || !data) throw error || new Error('Article not found')
        setArticle(data)
      } catch (error) {
        toast.error('لم يتم العثور على المقال')
        navigate('/admin/articles')
      } finally {
        setLoading(false)
      }
    }
    fetchArticle()
  }, [id, navigate])

  if (loading) {
    return <div>جاري تحميل بيانات المقال...</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">تعديل المقال</h1>
        <p className="text-gray-600 mt-2">تعديل بيانات المقال "{article?.title}"</p>
      </div>
      {article && <ArticleForm article={article} />}
    </div>
  )
}

export default AdminEditArticle
