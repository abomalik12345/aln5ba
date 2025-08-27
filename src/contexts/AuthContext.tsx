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

  useEffect(() => {
    const fetchSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setUser(session?.user ?? null)
      if (session?.user) {
        await fetchProfile(session.user.id)
      }
      setLoading(false)
    }
    fetchSession()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setUser(session?.user ?? null)
        if (session?.user) {
          await fetchProfile(session.user.id)
        } else {
          setProfile(null)
        }
        setLoading(false)
      }
    )

    return () => subscription?.unsubscribe()
  }, [])

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) {
        // This error (PGRST116) occurs if no profile is found for the user.
        // This is a recoverable state, not a critical error.
        // We log a warning and set the profile to null.
        if (error.code === 'PGRST116') {
          console.warn('No profile found for this user. A profile should be created automatically on sign up.');
          setProfile(null)
        } else {
          // For other database errors, we throw them to be caught below.
          throw error
        }
      } else {
        setProfile(data)
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء جلب الملف الشخصي.')
      console.error('Error fetching profile:', error)
      setProfile(null) // Ensure profile is null on any other error
    }
  }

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
      // The success message is now handled in the component
    } catch (error: any) {
      toast.error(error.message)
      throw error
    }
  }

  const signIn = async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error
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
      
      setProfile(prev => prev ? { ...prev, ...updates } : null)
      toast.success('تم تحديث الملف الشخصي بنجاح!')
    } catch (error: any) {
      toast.error('خطأ في تحديث الملف الشخصي')
      throw error
    }
  }

  const value = {
    user,
    profile,
    loading,
    signUp,
    signIn,
    signOut,
    updateProfile,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
