import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { Menu, X, User, Home, Building2, BookOpen, Info, Phone, LogIn, LogOut, Settings } from 'lucide-react'

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false)
  const { user, profile, signOut } = useAuth()

  const handleSignOut = async () => {
    setIsProfileMenuOpen(false)
    setIsMenuOpen(false)
    await signOut()
  }

  const menuItems = [
    { name: 'الرئيسية', href: '/', icon: Home },
    { name: 'شقق للإيجار', href: '/rent', icon: Building2 },
    { name: 'شقق للبيع', href: '/sale', icon: Building2 },
    { name: 'المقالات', href: '/articles', icon: BookOpen },
    { name: 'من نحن', href: '/about', icon: Info },
    { name: 'اتصل بنا', href: '/contact', icon: Phone },
  ]

  return (
    <header className="bg-white shadow-md relative z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 space-x-reverse">
            <Building2 className="h-8 w-8 text-blue-600" />
            <span className="text-xl font-bold text-gray-900">النخبة للتسويق العقاري</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8 space-x-reverse">
            {menuItems.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className="text-gray-700 hover:text-blue-600 px-3 py-2 text-sm font-medium transition-colors"
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* User Menu */}
          <div className="hidden md:flex items-center space-x-4 space-x-reverse">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className="flex items-center space-x-2 space-x-reverse text-gray-700 hover:text-blue-600"
                >
                  <User className="h-6 w-6" />
                  <span className="text-sm font-medium">
                    {profile?.full_name || 'المستخدم'}
                  </span>
                </button>

                {isProfileMenuOpen && (
                  <div className="absolute left-0 mt-2 w-56 bg-white rounded-md shadow-lg py-1 z-50">
                    <Link
                      to="/profile"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2 space-x-reverse"
                      onClick={() => setIsProfileMenuOpen(false)}
                    >
                      <User className="h-4 w-4" />
                      <span>ملفي الشخصي</span>
                    </Link>
                    
                    {profile?.role === 'admin' && (
                      <Link
                        to="/admin"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2 space-x-reverse"
                        onClick={() => setIsProfileMenuOpen(false)}
                      >
                        <Settings className="h-4 w-4" />
                        <span>لوحة تحكم المشرف</span>
                      </Link>
                    )}

                    <div className="border-t border-gray-100 my-1"></div>

                    <button
                      onClick={handleSignOut}
                      className="block w-full text-right px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2 space-x-reverse"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>تسجيل الخروج</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors flex items-center space-x-2 space-x-reverse"
              >
                <LogIn className="h-4 w-4" />
                <span>تسجيل الدخول</span>
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-700 hover:text-blue-600 p-2"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-white border-t">
              {menuItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className="text-gray-700 hover:text-blue-600 block px-3 py-2 text-base font-medium flex items-center space-x-2 space-x-reverse"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <item.icon className="h-5 w-5" />
                  <span>{item.name}</span>
                </Link>
              ))}

              <div className="border-t pt-4 mt-4">
                {user ? (
                  <>
                    <Link
                      to="/profile"
                      className="text-gray-700 hover:text-blue-600 block px-3 py-2 text-base font-medium flex items-center space-x-2 space-x-reverse"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <User className="h-5 w-5" />
                      <span>ملفي الشخصي</span>
                    </Link>

                    {profile?.role === 'admin' && (
                      <Link
                        to="/admin"
                        className="text-gray-700 hover:text-blue-600 block px-3 py-2 text-base font-medium flex items-center space-x-2 space-x-reverse"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <Settings className="h-5 w-5" />
                        <span>لوحة تحكم المشرف</span>
                      </Link>
                    )}
                    
                    <button
                      onClick={handleSignOut}
                      className="text-gray-700 hover:text-blue-600 block px-3 py-2 text-base font-medium flex items-center space-x-2 space-x-reverse w-full text-right"
                    >
                      <LogOut className="h-5 w-5" />
                      <span>تسجيل الخروج</span>
                    </button>
                  </>
                ) : (
                  <Link
                    to="/login"
                    className="text-gray-700 hover:text-blue-600 block px-3 py-2 text-base font-medium flex items-center space-x-2 space-x-reverse"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <LogIn className="h-5 w-5" />
                    <span>تسجيل الدخول</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}

export default Header
