create or replace function public.track_powerzone_order(p_tracking_token text)
returns table(order_status text, order_created_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select o.status, o.created_at
  from public.orders as o
  where p_tracking_token ~ '^([0-9]{24}|[a-f0-9]{32}|[a-f0-9]{64})$'
    and o.tracking_token_hash = encode(extensions.digest(p_tracking_token, 'sha256'), 'hex')
  limit 1
$$;
revoke all on function public.track_powerzone_order(text) from public;
grant execute on function public.track_powerzone_order(text) to anon, authenticated;
