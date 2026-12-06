alter table public.orders add column if not exists tracking_token_hash text;

alter table public.orders drop constraint if exists orders_tracking_token_hash_format;
alter table public.orders add constraint orders_tracking_token_hash_format
  check (tracking_token_hash is null or tracking_token_hash ~ '^[a-f0-9]{64}$');
create unique index if not exists orders_tracking_token_hash_unique
  on public.orders (tracking_token_hash) where tracking_token_hash is not null;

alter table public.orders drop constraint if exists orders_total_check;
alter table public.orders add constraint orders_total_check check (total >= 0::numeric);

drop policy if exists "Visitors may submit new orders" on public.orders;
create policy "Visitors may submit new orders" on public.orders
  for insert to anon, authenticated
  with check (status = 'new' and tracking_token_hash ~ '^[a-f0-9]{64}$');

drop policy if exists "Only listed admins may delete orders" on public.orders;
create policy "Only listed admins may delete orders" on public.orders
  for delete to authenticated
  using ((select public.is_powerzone_admin()));

create or replace function public.track_powerzone_order(p_tracking_token text)
returns table(order_status text, order_created_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select o.status, o.created_at
  from public.orders as o
  where p_tracking_token ~ '^[a-f0-9]{64}$'
    and o.tracking_token_hash = encode(extensions.digest(p_tracking_token, 'sha256'), 'hex')
  limit 1
$$;
revoke all on function public.track_powerzone_order(text) from public;
grant execute on function public.track_powerzone_order(text) to anon, authenticated;

grant usage on schema public to anon, authenticated;
grant insert on table public.orders to anon, authenticated;
grant select, update, delete on table public.orders to authenticated;
