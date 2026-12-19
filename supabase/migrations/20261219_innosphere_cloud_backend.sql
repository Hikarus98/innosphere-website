-- InnoSphere cloud backend (additive; never alters or deletes existing memberships).
begin;
create table if not exists public.innosphere_records (
  kind text not null check (kind in ('submission','topic','event','discussion','team')),
  id text not null,
  payload jsonb not null check (jsonb_typeof(payload) = 'object' and payload ? 'id' and payload->>'id' = id),
  created_at timestamptz not null default now(),
  primary key (kind,id)
);
create index if not exists innosphere_records_kind_created_idx on public.innosphere_records(kind,created_at desc);
alter table public.innosphere_records enable row level security;
revoke all on public.innosphere_records from anon, authenticated;
grant select,insert,update,delete on public.innosphere_records to service_role;
create table if not exists public.innosphere_admin_sessions (
  token_hash text primary key,
  expires_at timestamptz not null
);
alter table public.innosphere_admin_sessions enable row level security;
revoke all on public.innosphere_admin_sessions from anon, authenticated;
grant select,insert,delete on public.innosphere_admin_sessions to service_role;
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('innosphere-team','innosphere-team',true,2097152,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
commit;
