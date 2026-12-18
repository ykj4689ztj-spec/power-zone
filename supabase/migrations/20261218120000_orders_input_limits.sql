-- حدود إضافية على بيانات الطلبات المرسلة من الزوار (طبقة حماية ثانية بجانب فحص المتصفح).
-- NOT VALID: لا تفحص الطلبات القديمة، وتُطبَّق على أي إدخال أو تعديل جديد.
alter table public.orders drop constraint if exists orders_input_limits;
alter table public.orders add constraint orders_input_limits check (
  char_length(customer_name) between 2 and 120
  and customer_phone ~ '^01[0125][0-9]{8}$'
  and char_length(customer_address) between 5 and 500
  and (customer_notes is null or char_length(customer_notes) <= 1000)
  and total <= 10000000
) not valid;
