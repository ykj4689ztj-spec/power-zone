# ملاحظات Supabase

- أُضيف `20261206000000_base_orders_and_admin.sql` (جدول `orders` ودالة `is_powerzone_admin` وجدول إيميلات المسؤولين). مُعاد كتابته من هيكل المشروع الحالي، وراجعه مرة قبل الاعتماد عليه لإعادة بناء المشروع من الصفر. إيميلات المسؤولين نفسها لا تُحفظ في الريبو.
- من لوحة Supabase: Authentication → Sign In / Providers → عطّل **Allow new users to sign up**، حتى لا يستطيع أحد إنشاء حساب بنفسه. المسؤول يُضاف يدويًا للقائمة المعتمدة فقط.
- الملف `20261218120000_orders_input_limits.sql` جديد ولم يُطبَّق بعد: شغّله من SQL Editor أو بـ `supabase db push`.
