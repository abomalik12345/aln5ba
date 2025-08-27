import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import SearchForm from '../components/SearchForm'
import ApartmentCard from '../components/ApartmentCard'
import { supabase, Apartment } from '../lib/supabase'
import { Building2, Users, Star, Shield } from 'lucide-react'
import toast from 'react-hot-toast'

const Home: React.FC = () => {
  const [featuredApartments, setFeaturedApartments] = useState<Apartment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchFeaturedApartments()
  }, [])

  const fetchFeaturedApartments = async () => {
    try {
      const { data, error } = await supabase
        .from('apartments')
        .select(`
          *,
          reviews(rating)
        `)
        .eq('listing_type', 'rent')
        .eq('is_published', true)
        .eq('city', 'أسوان')
        .order('created_at', { ascending: false })
        .limit(6)

      if (error) throw error

      const apartmentsWithRating = data.map(apartment => ({
        ...apartment,
        average_rating: apartment.reviews?.length > 0
          ? apartment.reviews.reduce((sum: number, review: any) => sum + review.rating, 0) / apartment.reviews.length
          : 0,
        review_count: apartment.reviews?.length || 0
      }))

      setFeaturedApartments(apartmentsWithRating)
    } catch (error: any) {
      toast.error('خطأ في تحميل الشقق المميزة')
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (searchData: any) => {
    // Navigate to search results
    console.log('Search data:', searchData)
    toast.success('سيتم تطبيق البحث قريباً')
  }

  const features = [
    {
      icon: Building2,
      title: 'عقارات مميزة',
      description: 'اختر من بين أفضل العقارات والشقق الفندقية في أسوان'
    },
    {
      icon: Users,
      title: 'خدمة العملاء',
      description: 'فريق دعم متاح 24/7 لخدمتكم'
    },
    {
      icon: Star,
      title: 'تقييمات موثوقة',
      description: 'تقييمات حقيقية من النزلاء السابقين'
    },
    {
      icon: Shield,
      title: 'حجز آمن',
      description: 'نظام دفع آمن ومضمون'
    }
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-10"
          >
            <h1 className="text-4xl md:text-6xl font-bold mb-4">
              اكتشف أفضل العقارات في أسوان
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 max-w-3xl mx-auto">
              احجز شقتك المثالية للإقامة أو ابحث عن عقار أحلامك للشراء
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <SearchForm onSearch={handleSearch} className="max-w-4xl mx-auto" />
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              لماذا تختار النخبة؟
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              نوفر لك تجربة حجز استثنائية مع أفضل الخدمات العقارية في أسوان
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="text-center"
              >
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Apartments */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              شقق مميزة للإيجار في أسوان
            </h2>
            <p className="text-xl text-gray-600">
              اكتشف أفضل الشقق المتاحة للحجز الفوري
            </p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, index) => (
                <div key={index} className="bg-gray-200 rounded-lg h-80 animate-pulse"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredApartments.map((apartment, index) => (
                <motion.div
                  key={apartment.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <ApartmentCard apartment={apartment} />
                </motion.div>
              ))}
            </div>
          )}

          <div className="text-center mt-10">
            <a
              href="/rent"
              className="bg-blue-600 text-white px-8 py-3 rounded-lg text-lg font-medium hover:bg-blue-700 transition-colors inline-block"
            >
              عرض جميع الشقق
            </a>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">
            هل تريد عرض عقارك؟
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            انضم إلى الملاك الذين يعرضون عقاراتهم على منصتنا في أسوان
          </p>
          <a
            href="/contact"
            className="bg-white text-blue-600 px-8 py-3 rounded-lg text-lg font-medium hover:bg-gray-100 transition-colors inline-block"
          >
            تواصل معنا
          </a>
        </div>
      </section>
    </div>
  )
}

export default Home
