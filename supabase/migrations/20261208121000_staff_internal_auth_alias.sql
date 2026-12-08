alter table public.powerzone_staff_accounts
  add column auth_email text not null unique
  check (auth_email ~ '^pz[a-f0-9-]{36}@staff\.powerzone\.invalid$');
