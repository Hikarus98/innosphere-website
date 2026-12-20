-- Add a dedicated administrator allowlist to the existing production database.
-- No memberships, research records or storage objects are changed.
begin;
create table if not exists public.innosphere_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique check (email = lower(trim(email))),
  created_at timestamptz not null default now()
);
alter table public.innosphere_admins enable row level security;
revoke all on public.innosphere_admins from anon, authenticated;
grant select,insert,update,delete on public.innosphere_admins to service_role;
alter table public.innosphere_admin_sessions
  add column if not exists admin_user_id uuid references public.innosphere_admins(user_id) on delete cascade;
commit;
-- Provision an administrator in Authentication > Users, then add their verified
-- auth.users UUID and normalized email to innosphere_admins via the SQL editor.
-- Remove the allowlist row to immediately revoke the administrator and their sessions.
