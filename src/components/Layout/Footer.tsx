import React from 'react'
import { Link } from 'react-router-dom'
import { Building2, Facebook, Twitter, Instagram, Phone, Mail, MapPin } from 'lucide-react'

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2 space-x-reverse">
              <Building2 className="h-8 w-8 text-blue-400" />
              <span className="text-xl font-bold">النخبة للتسويق العقاري</span>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed">
              نوفر لك أفضل الشقق والعقارات للإيجار اليومي والشراء في أسوان. 
              تجربة مميزة وخدمة راقية بأسعار منافسة.
            </p>
            <div className="flex space-x-4 space-x-reverse">
              <a href="#" className="text-gray-300 hover:text-blue-400 transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-300 hover:text-blue-400 transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-300 hover:text-blue-400 transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">روابط سريعة</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-gray-300 hover:text-blue-400 transition-colors text-sm">
                  الرئيسية
                </Link>
              </li>
              <li>
                <Link to="/rent" className="text-gray-300 hover:text-blue-400 transition-colors text-sm">
                  شقق للإيجار
                </Link>
              </li>
              <li>
                <Link to="/sale" className="text-gray-300 hover:text-blue-400 transition-colors text-sm">
                  شقق للبيع
                </Link>
              </li>
              <li>
                <Link to="/articles" className="text-gray-300 hover:text-blue-400 transition-colors text-sm">
                  المقالات
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">خدماتنا</h3>
            <ul className="space-y-2">
              <li className="text-gray-300 text-sm">حجز فوري وآمن</li>
              <li className="text-gray-300 text-sm">خدمة عملاء 24/7</li>
              <li className="text-gray-300 text-sm">أسعار شفافة</li>
              <li className="text-gray-300 text-sm">عقارات موثقة</li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">تواصل معنا</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 space-x-reverse">
                <Phone className="h-5 w-5 text-blue-400" />
                <span className="text-gray-300 text-sm">+20 123 456 7890</span>
              </div>
              <div className="flex items-center space-x-3 space-x-reverse">
                <Mail className="h-5 w-5 text-blue-400" />
                <span className="text-gray-300 text-sm">info@al-nokhba.com</span>
              </div>
              <div className="flex items-center space-x-3 space-x-reverse">
                <MapPin className="h-5 w-5 text-blue-400" />
                <span className="text-gray-300 text-sm">أسوان، جمهورية مصر العربية</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-300 text-sm">
              © 2025 النخبة للتسويق العقاري. جميع الحقوق محفوظة.
            </p>
            <div className="flex space-x-6 space-x-reverse mt-4 md:mt-0">
              <Link to="/privacy" className="text-gray-300 hover:text-blue-400 text-sm transition-colors">
                سياسة الخصوصية
              </Link>
              <Link to="/terms" className="text-gray-300 hover:text-blue-400 text-sm transition-colors">
                شروط الاستخدام
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
