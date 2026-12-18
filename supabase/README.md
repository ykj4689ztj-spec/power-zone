# ملاحظات Supabase

- تعريف جدول `orders` ودالة `public.is_powerzone_admin()` وجدول المسؤولين موجودة في مشروع Supabase الفعلي ولم تُحفظ في هذا المجلد. صدّرها من لوحة Supabase (`supabase db dump --schema public`) وأضفها كأول ملف في `migrations/` حتى يمكن إعادة بناء المشروع من الصفر.
- من لوحة Supabase: Authentication → Sign In / Providers → عطّل **Allow new users to sign up**، حتى لا يستطيع أحد إنشاء حساب بنفسه. المسؤول يُضاف يدويًا للقائمة المعتمدة فقط.
- الملف `20261218120000_orders_input_limits.sql` جديد ولم يُطبَّق بعد: شغّله من SQL Editor أو بـ `supabase db push`.
