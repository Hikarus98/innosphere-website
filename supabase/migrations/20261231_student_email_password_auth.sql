-- Student Self-Service Email/Password Authentication (Additive, Idempotent, Non-Destructive)
-- Preserves all existing student_profiles, memberships, research_papers, paper_files,
-- innosphere_admins, innosphere_faculty, storage buckets, and policies.

begin;

-- 1. Track verified identity state on student_profiles without trusting user_metadata.
do $$
declare
  v_col_exists boolean;
begin
  select exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'student_profiles'
      and column_name = 'email_verified'
  ) into v_col_exists;

  alter table public.student_profiles
    add column if not exists email_verified boolean not null default false;
  alter table public.student_profiles
    add column if not exists verification_method text not null default 'unverified';
  alter table public.student_profiles
    add column if not exists verified_at timestamptz;
  alter table public.student_profiles
    add column if not exists research_interests text not null default '';
  alter table public.student_profiles
    add column if not exists skills text not null default '';

  if not v_col_exists then
    -- Preserve only matching, actually confirmed legacy Auth identities.
    update public.student_profiles as p
    set
      email_verified = true,
      verification_method = 'legacy_otp_verified',
      verified_at = u.email_confirmed_at
    from auth.users as u
    where p.id = u.id
      and lower(trim(p.email)) = lower(trim(u.email))
      and u.email_confirmed_at is not null
      and coalesce(u.raw_app_meta_data->>'email_verified', '') <> 'false'
      and coalesce(u.raw_app_meta_data->>'verification_method', '') <> 'self_service_unverified'
      and p.email_verified = false;
  end if;
end $$;

-- Reconcile a prior partially applied prototype migration without deleting data.
update public.student_profiles as p
set email_verified = false, verification_method = 'unverified', verified_at = null
where p.email_verified = true and not exists (
  select 1 from auth.users as u
  where u.id = p.id
    and lower(trim(u.email)) = lower(trim(p.email))
    and u.email_confirmed_at is not null
    and coalesce(u.raw_app_meta_data->>'email_verified', '') <> 'false'
    and coalesce(u.raw_app_meta_data->>'verification_method', '') <> 'self_service_unverified'
);

-- All profile mutations are already handled by the service-role student-sync
-- endpoint. Retain own-row read access but prevent direct client email squatting.
revoke insert, update on public.student_profiles from anon, authenticated;

-- 2. Prevent authenticated clients from tampering with verification status or immutable identity fields.
create or replace function public.protect_student_profile_verification()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if tg_op = 'INSERT' then
      new.email_verified := false;
      new.verification_method := 'unverified';
      new.verified_at := null;
    elsif tg_op = 'UPDATE' then
      new.id := old.id;
      new.email := old.email;
      new.email_verified := old.email_verified;
      new.verification_method := old.verification_method;
      new.verified_at := old.verified_at;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_student_profile_verification on public.student_profiles;
create trigger trg_protect_student_profile_verification
  before insert or update on public.student_profiles
  for each row
  execute function public.protect_student_profile_verification();

-- 3. Supabase Auth "Before User Created" Hook for backend domain enforcement (@gnuindia.org).
-- Enable in Supabase Dashboard -> Authentication -> Hooks -> Before User Created
-- pointing to Postgres function: public.hook_restrict_signup_by_email_domain.
create or replace function public.hook_restrict_signup_by_email_domain(event jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text;
  v_domain text;
begin
  v_email := lower(trim(coalesce(event->'user'->>'email', '')));
  v_domain := split_part(v_email, '@', 2);

  if v_email = '' or v_domain = '' then
    return jsonb_build_object(
      'error', jsonb_build_object(
        'http_code', 400,
        'message', 'A valid @gnuindia.org email address is required.'
      )
    );
  end if;

  if v_domain = 'gnuindia.org' and v_email ~ '^[^@[:space:]]+@gnuindia[.]org$' then
    return '{}'::jsonb;
  end if;

  return jsonb_build_object(
    'error', jsonb_build_object(
      'http_code', 403,
      'message', 'Use your official @gnuindia.org email address.'
    )
  );
end;
$$;

revoke all on function public.hook_restrict_signup_by_email_domain(jsonb) from public, anon, authenticated;
grant execute on function public.hook_restrict_signup_by_email_domain(jsonb) to supabase_auth_admin;

commit;
