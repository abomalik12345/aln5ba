import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { supabase, Article } from '../lib/supabase'
import { Calendar, User, ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'

const ArticleDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [article, setArticle] = useState<Article & { author?: { full_name: string } } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (id) {
      fetchArticle()
    }
  }, [id])

  const fetchArticle = async () => {
    try {
      const { data, error } = await supabase
        .from('articles')
        .select(`
          *,
          author:profiles(full_name)
        `)
        .eq('id', id)
        .eq('is_published', true)
        .single()

      if (error) throw error
      setArticle(data)
    } catch (error: any) {
      toast.error('خطأ في تحميل المقال')
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!article) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">المقال غير موجود</h2>
          <button
            onClick={() => navigate('/articles')}
            className="text-blue-600 hover:text-blue-800"
          >
            العودة للمقالات
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate('/articles')}
          className="flex items-center space-x-2 space-x-reverse text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>العودة للمقالات</span>
        </button>

        <motion.article
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="bg-white rounded-lg shadow-md overflow-hidden"
        >
          {/* Article Image */}
          {article.image_url && (
            <div className="relative">
              <img
                src={article.image_url}
                alt={article.title}
                className="w-full h-64 md:h-96 object-cover"
              />
            </div>
          )}

          <div className="p-8">
            {/* Article Header */}
            <div className="mb-6">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                {article.title}
              </h1>

              <div className="flex items-center space-x-6 space-x-reverse text-gray-500">
                <div className="flex items-center space-x-2 space-x-reverse">
                  <User className="h-5 w-5" />
                  <span>{article.author?.full_name || 'مجهول'}</span>
                </div>
                <div className="flex items-center space-x-2 space-x-reverse">
                  <Calendar className="h-5 w-5" />
                  <span>{new Date(article.created_at).toLocaleDateString('ar-SA')}</span>
                </div>
              </div>
            </div>

            {/* Article Content */}
            <div className="prose prose-lg max-w-none">
              <div 
                className="text-gray-700 leading-relaxed"
                style={{ whiteSpace: 'pre-line' }}
              >
                {article.content}
              </div>
            </div>
          </div>
        </motion.article>
      </div>
    </div>
  )
}

export default ArticleDetails
