/*
# إنشاء قاعدة البيانات الأولية لموقع حجز الشقق الفندقية
إنشاء جداول المستخدمين، الشقق، الحجوزات، التقييمات، والمقالات

## Query Description: 
هذه العملية ستنشئ الهيكل الأساسي لقاعدة البيانات. 
سيتم إنشاء جداول جديدة لإدارة المستخدمين والشقق والحجوزات.
العملية آمنة ولا تؤثر على أي بيانات موجودة.

## Metadata:
- Schema-Category: "Safe"
- Impact-Level: "Low"
- Requires-Backup: false
- Reversible: true

## Structure Details:
- profiles: معلومات المستخدمين
- apartments: بيانات الشقق
- bookings: حجوزات المستخدمين
- reviews: تقييمات الشقق
- articles: مقالات الموقع

## Security Implications:
- RLS Status: Enabled
- Policy Changes: Yes
- Auth Requirements: استخدام Supabase Auth

## Performance Impact:
- Indexes: Added for foreign keys and common queries
- Triggers: Added for user profile creation
- Estimated Impact: بدء نظيف بدون تأثير على الأداء
*/

-- إنشاء جدول الملفات الشخصية
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT,
    phone TEXT,
    role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (id)
);

-- إنشاء جدول الشقق
CREATE TABLE IF NOT EXISTS public.apartments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    price_per_night DECIMAL(10,2) NOT NULL,
    sale_price DECIMAL(10,2),
    listing_type TEXT NOT NULL CHECK (listing_type IN ('rent', 'sale')),
    bedrooms INTEGER NOT NULL DEFAULT 1,
    bathrooms INTEGER NOT NULL DEFAULT 1,
    max_guests INTEGER NOT NULL DEFAULT 2,
    area DECIMAL(8,2),
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    images TEXT[] DEFAULT '{}',
    amenities TEXT[] DEFAULT '{}',
    is_published BOOLEAN DEFAULT false,
    owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- إنشاء جدول الحجوزات
CREATE TABLE IF NOT EXISTS public.bookings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    apartment_id UUID REFERENCES public.apartments(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    check_in_date DATE NOT NULL,
    check_out_date DATE NOT NULL,
    guests_count INTEGER NOT NULL DEFAULT 1,
    total_price DECIMAL(10,2) NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- إنشاء جدول التقييمات
CREATE TABLE IF NOT EXISTS public.reviews (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    apartment_id UUID REFERENCES public.apartments(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(apartment_id, user_id)
);

-- إنشاء جدول المقالات
CREATE TABLE IF NOT EXISTS public.articles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    excerpt TEXT,
    image_url TEXT,
    author_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    is_published BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- إنشاء الفهارس
CREATE INDEX IF NOT EXISTS idx_apartments_listing_type ON public.apartments(listing_type);
CREATE INDEX IF NOT EXISTS idx_apartments_is_published ON public.apartments(is_published);
CREATE INDEX IF NOT EXISTS idx_apartments_city ON public.apartments(city);
CREATE INDEX IF NOT EXISTS idx_bookings_apartment_id ON public.bookings(apartment_id);
CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON public.bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_dates ON public.bookings(check_in_date, check_out_date);
CREATE INDEX IF NOT EXISTS idx_reviews_apartment_id ON public.reviews(apartment_id);
CREATE INDEX IF NOT EXISTS idx_articles_is_published ON public.articles(is_published);

-- تفعيل RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.apartments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;

-- سياسات الأمان للملفات الشخصية
CREATE POLICY "المستخدمون يمكنهم عرض جميع الملفات الشخصية" ON public.profiles
    FOR SELECT USING (true);

CREATE POLICY "المستخدمون يمكنهم تحديث ملفهم الشخصي" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "إدراج الملف الشخصي عند التسجيل" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- سياسات الأمان للشقق
CREATE POLICY "الجميع يمكنهم عرض الشقق المنشورة" ON public.apartments
    FOR SELECT USING (is_published = true);

CREATE POLICY "المالكون والإداريون يمكنهم عرض جميع الشقق" ON public.apartments
    FOR SELECT USING (
        auth.uid() = owner_id OR 
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "المالكون والإداريون يمكنهم إدراج الشقق" ON public.apartments
    FOR INSERT WITH CHECK (
        auth.uid() = owner_id OR 
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "المالكون والإداريون يمكنهم تحديث الشقق" ON public.apartments
    FOR UPDATE USING (
        auth.uid() = owner_id OR 
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "المالكون والإداريون يمكنهم حذف الشقق" ON public.apartments
    FOR DELETE USING (
        auth.uid() = owner_id OR 
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- سياسات الأمان للحجوزات
CREATE POLICY "المستخدمون يمكنهم عرض حجوزاتهم" ON public.bookings
    FOR SELECT USING (
        auth.uid() = user_id OR 
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "المستخدمون يمكنهم إنشاء حجوزات" ON public.bookings
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "المستخدمون والإداريون يمكنهم تحديث الحجوزات" ON public.bookings
    FOR UPDATE USING (
        auth.uid() = user_id OR 
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- سياسات الأمان للتقييمات
CREATE POLICY "الجميع يمكنهم عرض التقييمات" ON public.reviews
    FOR SELECT USING (true);

CREATE POLICY "المستخدمون يمكنهم إضافة تقييمات" ON public.reviews
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "المستخدمون يمكنهم تحديث تقييماتهم" ON public.reviews
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "المستخدمون والإداريون يمكنهم حذف التقييمات" ON public.reviews
    FOR DELETE USING (
        auth.uid() = user_id OR 
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- سياسات الأمان للمقالات
CREATE POLICY "الجميع يمكنهم عرض المقالات المنشورة" ON public.articles
    FOR SELECT USING (is_published = true);

CREATE POLICY "الإداريون يمكنهم عرض جميع المقالات" ON public.articles
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "الإداريون يمكنهم إدارة المقالات" ON public.articles
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- إنشاء دالة لتحديث updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- إنشاء المشغلات لتحديث updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_apartments_updated_at BEFORE UPDATE ON public.apartments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON public.bookings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_articles_updated_at BEFORE UPDATE ON public.articles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- دالة لإنشاء ملف شخصي تلقائياً عند التسجيل
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name)
    VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- مشغل لإنشاء ملف شخصي عند التسجيل
CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
