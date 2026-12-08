create table if not exists public.powerzone_staff_accounts (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid not null unique references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9][a-z0-9_-]{2,31}$'),
  active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.powerzone_staff_accounts enable row level security;
revoke all privileges on table public.powerzone_staff_accounts from public, anon, authenticated;
grant all privileges on table public.powerzone_staff_accounts to service_role;

create or replace function public.is_powerzone_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.powerzone_staff_accounts as s
    where s.auth_user_id = (select auth.uid())
      and s.active = true
  );
$$;
revoke all on function public.is_powerzone_staff() from public, anon;
grant execute on function public.is_powerzone_staff() to authenticated;

drop policy if exists "Only listed admins may read orders" on public.orders;
create policy "Admins and active staff may read orders" on public.orders
  for select to authenticated
  using ((select public.is_powerzone_admin()) or (select public.is_powerzone_staff()));

drop policy if exists "Only listed admins may update order status" on public.orders;
create policy "Admins and staff may update allowed order status" on public.orders
  for update to authenticated
  using (
    (select public.is_powerzone_admin())
    or ((select public.is_powerzone_staff()) and status in ('new', 'processing'))
  )
  with check (
    (select public.is_powerzone_admin())
    or ((select public.is_powerzone_staff()) and status = 'processing')
  );

revoke update on public.orders from public, anon, authenticated;
grant update (status) on public.orders to authenticated;
