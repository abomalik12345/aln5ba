/*
# [تفعيل RLS وإضافة سياسات الأمان]
هذا الترحيل يقوم بتفعيل أمان على مستوى الصف (RLS) لجميع الجداول العامة ويضيف سياسات وصول محددة لكل جدول لحماية البيانات من الوصول غير المصرح به.

## وصف الاستعلام:
هذا الإجراء سيقوم بتقييد الوصول إلى البيانات بشكل كبير. بعد تطبيقه، لن يتمكن أي مستخدم (بما في ذلك المستخدمين غير المسجلين) من قراءة أو كتابة أي بيانات إلا إذا كانت هناك سياسة (Policy) تسمح بذلك صراحةً. هذا يحل الثغرات الأمنية الحرجة المكتشفة.

## بيانات التعريف:
- تصنيف المخطط: "Structural", "Dangerous"
- مستوى التأثير: "High"
- يتطلب نسخة احتياطية: true
- قابل للعكس: true (عبر تعطيل RLS أو حذف السياسات)

## تفاصيل الهيكل:
- الجداول المتأثرة: apartments, articles, bookings, profiles, reviews
- العمليات: ALTER TABLE ... ENABLE ROW LEVEL SECURITY, CREATE POLICY

## الآثار الأمنية:
- حالة RLS: سيتم تفعيله (Enabled) لجميع الجداول.
- تغييرات السياسة: نعم، سيتم إضافة سياسات جديدة للتحكم في الوصول.
- متطلبات المصادقة: ستصبح مطلوبة لمعظم عمليات الكتابة.

## تأثير الأداء:
- الفهارس: لا تغييرات.
- المشغلات: لا تغييرات.
- التأثير المقدر: قد يكون هناك تأثير طفيف على أداء الاستعلامات بسبب فحص السياسات، ولكن هذا ضروري للأمان.
*/

-- الخطوة 1: إنشاء دالة مساعدة للحصول على دور المستخدم الحالي
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN 'anon';
  ELSE
    RETURN (
      SELECT role FROM public.profiles WHERE id = auth.uid()
    );
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- الخطوة 2: تفعيل RLS وإضافة السياسات لجداول `apartments`
ALTER TABLE public.apartments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view published apartments" ON public.apartments;
CREATE POLICY "Public can view published apartments"
  ON public.apartments FOR SELECT
  USING (is_published = true);

DROP POLICY IF EXISTS "Admins can manage apartments" ON public.apartments;
CREATE POLICY "Admins can manage apartments"
  ON public.apartments FOR ALL
  USING (get_user_role() = 'admin')
  WITH CHECK (get_user_role() = 'admin');

-- الخطوة 3: تفعيل RLS وإضافة السياسات لجداول `articles`
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view published articles" ON public.articles;
CREATE POLICY "Public can view published articles"
  ON public.articles FOR SELECT
  USING (is_published = true);

DROP POLICY IF EXISTS "Admins can manage articles" ON public.articles;
CREATE POLICY "Admins can manage articles"
  ON public.articles FOR ALL
  USING (get_user_role() = 'admin')
  WITH CHECK (get_user_role() = 'admin');

-- الخطوة 4: تفعيل RLS وإضافة السياسات لجداول `profiles`
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Admins can manage profiles" ON public.profiles;
CREATE POLICY "Admins can manage profiles"
  ON public.profiles FOR ALL
  USING (get_user_role() = 'admin');

-- الخطوة 5: تفعيل RLS وإضافة السياسات لجداول `bookings`
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own bookings" ON public.bookings;
CREATE POLICY "Users can view their own bookings"
  ON public.bookings FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create bookings" ON public.bookings;
CREATE POLICY "Users can create bookings"
  ON public.bookings FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can manage bookings" ON public.bookings;
CREATE POLICY "Admins can manage bookings"
  ON public.bookings FOR ALL
  USING (get_user_role() = 'admin');

-- الخطوة 6: تفعيل RLS وإضافة السياسات لجداول `reviews`
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view all reviews" ON public.reviews;
CREATE POLICY "Public can view all reviews"
  ON public.reviews FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users can create reviews" ON public.reviews;
CREATE POLICY "Users can create reviews"
  ON public.reviews FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can manage their own reviews" ON public.reviews;
CREATE POLICY "Users can manage their own reviews"
  ON public.reviews FOR UPDATE, DELETE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can manage reviews" ON public.reviews;
CREATE POLICY "Admins can manage reviews"
  ON public.reviews FOR ALL
  USING (get_user_role() = 'admin');
