import React from 'react'
import ArticleForm from './ArticleForm'

const AdminAddArticle: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">إضافة مقال جديد</h1>
        <p className="text-gray-600 mt-2">املأ النموذج التالي لإضافة مقال جديد إلى المنصة</p>
      </div>
      <ArticleForm />
    </div>
  )
}

export default AdminAddArticle
