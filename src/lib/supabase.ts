import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Types
export interface Profile {
  id: string
  email: string
  full_name?: string
  phone?: string
  role: 'user' | 'admin'
  avatar_url?: string
  created_at: string
  updated_at: string
}

export interface Apartment {
  id: string
  title: string
  description?: string
  price_per_night: number
  sale_price?: number
  listing_type: 'rent' | 'sale'
  bedrooms: number
  bathrooms: number
  max_guests: number
  area?: number
  address: string
  city: string
  images: string[]
  amenities: string[]
  is_published: boolean
  owner_id: string
  created_at: string
  updated_at: string
}

export interface Booking {
  id: string
  apartment_id: string
  user_id: string
  check_in_date: string
  check_out_date: string
  guests_count: number
  total_price: number
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  notes?: string
  created_at: string
  updated_at: string
  apartment?: Apartment
  user?: Profile
}

export interface Review {
  id: string
  apartment_id: string
  user_id: string
  rating: number
  comment?: string
  created_at: string
  user?: Profile
}

export interface Article {
  id: string
  title: string
  content: string
  excerpt?: string
  image_url?: string
  author_id: string
  is_published: boolean
  created_at: string
  updated_at: string
  author?: Profile
}
