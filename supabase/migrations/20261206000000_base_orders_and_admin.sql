-- الأساسيات التي كانت موجودة في مشروع Supabase الفعلي فقط: جدول الطلبات ودالة المسؤول.
-- أُعيدت كتابتها من هيكل قاعدة البيانات الحالية. كلها "if not exists / or replace"
-- فتشغيلها على المشروع الحالي لا يغيّر شيئًا، وتسمح بإعادة بناء المشروع من الصفر.
-- السياسات والصلاحيات على orders في الملفات التالية.

create extension if not exists pgcrypto with schema extensions;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- إيميلات المسؤولين المعتمدين (تُضاف يدويًا من لوحة Supabase، ليست في هذا الملف).
create table if not exists private.powerzone_admin_emails (
  email text primary key check (email = lower(email))
);
alter table private.powerzone_admin_emails enable row level security;

create or replace function public.is_powerzone_admin()
returns boolean
language sql
stable
set search_path to ''
as $function$
  select exists (
    select 1
    from private.powerzone_admin_emails a
    where a.email = lower(coalesce((select auth.jwt() ->> 'email'), ''))
  );
$function$;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_phone text not null,
  customer_address text not null,
  customer_notes text not null default '',
  items jsonb not null,
  total numeric not null,
  status text not null default 'new',
  created_at timestamptz not null default now(),
  tracking_token_hash text
);
alter table public.orders enable row level security;
