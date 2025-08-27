import React, { createContext, useContext, useEffect, useState } from 'react'
import { User } from '@supabase/supabase-js'
import { supabase, Profile } from '../lib/supabase'
import toast from 'react-hot-toast'

interface AuthContextType {
  user: User | null
  profile: Profile | null
  loading: boolean
  signUp: (email: string, password: string, fullName: string) => Promise<void>
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  updateProfile: (updates: Partial<Profile>) => Promise<void>
  updatePassword: (newPassword: string) => Promise<void>
  sendPasswordResetEmail: (email: string) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) {
        if (error.code === 'PGRST116') {
          console.warn('No profile found for this user. A profile should be created automatically on sign up.');
          setProfile(null)
        } else {
          throw error
        }
      } else {
        setProfile(data)
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء جلب الملف الشخصي.')
      console.error('Error fetching profile:', error)
      setProfile(null)
    }
  }

  useEffect(() => {
    setLoading(true)

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      const currentUser = session?.user ?? null
      setUser(currentUser)

      if (event === 'PASSWORD_RECOVERY') {
        // Don't fetch profile during password recovery
      } else if (currentUser) {
        await fetchProfile(currentUser.id)
      } else {
        setProfile(null)
      }
      setLoading(false)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const signUp = async (email: string, password: string, fullName: string) => {
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
          emailRedirectTo: `${window.location.origin}/`
        }
      })

      if (error) throw error
    } catch (error: any) {
      toast.error(error.message)
      throw error
    }
  }

  const signIn = async (email: string, password: string) => {
    try {
      const { data: signInData, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error
      if (!signInData.user) throw new Error('Login successful but no user object was returned.')

      await fetchProfile(signInData.user.id)
      
      toast.success('تم تسجيل الدخول بنجاح!')
    } catch (error: any) {
      if (error && error.message === 'Email not confirmed') {
        toast.error('البريد الإلكتروني غير مؤكد. يرجى التحقق من بريدك الوارد.')
      } else {
        toast.error('خطأ في تسجيل الدخول. تأكد من صحة البريد الإلكتروني وكلمة المرور.')
      }
      throw error
    }
  }

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      
      toast.success('تم تسجيل الخروج بنجاح!')
    } catch (error: any) {
      toast.error('خطأ في تسجيل الخروج')
      throw error
    }
  }

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!user) return

    try {
      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id)

      if (error) throw error
      
      await fetchProfile(user.id);
      toast.success('تم تحديث الملف الشخصي بنجاح!')
    } catch (error: any)      {
      toast.error('خطأ في تحديث الملف الشخصي')
      throw error
    }
  }

  const updatePassword = async (newPassword: string) => {
    if (!user) return

    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword })
      if (error) throw error
      toast.success('تم تغيير كلمة المرور بنجاح!')
    } catch (error: any) {
      toast.error('خطأ في تغيير كلمة المرور')
      throw error
    }
  }

  const sendPasswordResetEmail = async (email: string) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
    } catch (error: any) {
      toast.error('حدث خطأ أثناء إرسال رابط إعادة التعيين.');
      throw error;
    }
  };

  const value = {
    user,
    profile,
    loading,
    signUp,
    signIn,
    signOut,
    updateProfile,
    updatePassword,
    sendPasswordResetEmail,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
