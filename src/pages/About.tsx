import React from 'react'
import { motion } from 'framer-motion'
import { Building2, Users, Star, Shield, Target, Award } from 'lucide-react'

const About: React.FC = () => {
  const stats = [
    { icon: Building2, label: 'عقار متاح', value: '1000+' },
    { icon: Users, label: 'عميل سعيد', value: '5000+' },
    { icon: Star, label: 'تقييم إيجابي', value: '98%' },
    { icon: Award, label: 'سنوات خبرة', value: '10+' },
  ]

  const values = [
    {
      icon: Shield,
      title: 'الأمان والثقة',
      description: 'نضمن لك تجربة آمنة وموثوقة في جميع التعاملات العقارية'
    },
    {
      icon: Target,
      title: 'الدقة والجودة',
      description: 'نتأكد من جودة جميع العقارات المعروضة على منصتنا في أسوان'
    },
    {
      icon: Users,
      title: 'خدمة العملاء',
      description: 'فريق دعم متاح على مدار الساعة لخدمتكم'
    },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              عن النخبة للتسويق العقاري
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 max-w-3xl mx-auto">
              نحن منصة رائدة في مجال التسويق العقاري في مدينة أسوان
            </p>
          </motion.div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-3xl font-bold text-gray-900 mb-6">
                قصتنا
              </h2>
              <div className="space-y-4 text-gray-700 leading-relaxed">
                <p>
                  بدأت رحلتنا في عام 2015 برؤية واضحة: جعل عملية البحث عن العقار المناسب 
                  أسهل وأكثر أماناً للباحثين عن سكن أو استثمار في أسوان.
                </p>
                <p>
                  اليوم، نفخر بكوننا واحدة من أكبر المنصات الرقمية للتسويق العقاري في أسوان، 
                  حيث نخدم آلاف العملاء سنوياً ونوفر لهم تجربة استثنائية.
                </p>
                <p>
                  نؤمن بأن كل عميل يستحق الحصول على أفضل خدمة، ولذلك نحرص على انتقاء 
                  أفضل العقارات والتأكد من جودتها قبل عرضها على منصتنا.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              <img
                src="https://img-wrapper.vercel.app/image?url=https://img-wrapper.vercel.app/image?url=https://img-wrapper.vercel.app/image?url=https://img-wrapper.vercel.app/image?url=https://placehold.co/600x400"
                alt="عن الشركة"
                className="rounded-lg shadow-lg"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-blue-600 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-white mb-4">
              إنجازاتنا بالأرقام
            </h2>
            <p className="text-xl text-blue-100">
              أرقام تعكس ثقة عملائنا وجودة خدماتنا
            </p>
          </motion.div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="text-center text-white"
              >
                <div className="bg-blue-500 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <stat.icon className="h-8 w-8" />
                </div>
                <div className="text-3xl font-bold mb-2">{stat.value}</div>
                <div className="text-blue-100">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              قيمنا ومبادئنا
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              نسعى دائماً لتقديم أفضل تجربة للعملاء من خلال الالتزام بقيمنا الأساسية
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {values.map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white rounded-lg shadow-md p-8 text-center"
              >
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                  <value.icon className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  {value.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {value.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Vision Section */}
      <section className="bg-gray-100 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <img
                src="https://img-wrapper.vercel.app/image?url=https://img-wrapper.vercel.app/image?url=https://img-wrapper.vercel.app/image?url=https://img-wrapper.vercel.app/image?url=https://placehold.co/600x400"
                alt="رؤيتنا"
                className="rounded-lg shadow-lg"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-3xl font-bold text-gray-900 mb-6">
                رؤيتنا ومهمتنا
              </h2>
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    رؤيتنا
                  </h3>
                  <p className="text-gray-700 leading-relaxed">
                    أن نكون المنصة الأولى والأكثر موثوقية في أسوان لخدمات 
                    التسويق العقاري والاستثمار.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    مهمتنا
                  </h3>
                  <p className="text-gray-700 leading-relaxed">
                    تسهيل عملية البحث والحجز والشراء للعملاء، وتوفير منصة موثوقة 
                    للملاك لعرض عقاراتهم وزيادة دخلهم.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default About
