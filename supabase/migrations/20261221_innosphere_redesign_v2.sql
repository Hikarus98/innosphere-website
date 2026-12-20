-- InnoSphere ResearchVerse v2 Redesign (Additive, Idempotent Migration)
-- Preserves all existing tables, policies, innosphere_admins allowlist,
-- innosphere_records, and all existing memberships records.
-- Do NOT rerun 20261219_innosphere_cloud_backend.sql or 20261220_innosphere_admin_auth.sql.

-- ============================================================================
-- PRE-MIGRATION VERIFICATION QUERIES (run manually before applying if desired)
-- ============================================================================
-- SELECT count(*) AS existing_memberships FROM public.memberships;
-- SELECT count(*) AS existing_records FROM public.innosphere_records;
-- SELECT count(*) AS existing_admins FROM public.innosphere_admins;

begin;

-- 1. Student Profiles linked to auth.users(id)
create table if not exists public.student_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  department text not null default '' check (department in ('', 'BSc IDF', 'BSc', 'BCA', 'MCA')),
  academic_year text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_student_profiles_email on public.student_profiles (email);

-- 2. Additive columns on existing public.memberships (preserves all 7+ existing rows)
alter table public.memberships add column if not exists user_id uuid references auth.users(id) on delete set null;
alter table public.memberships add column if not exists status text not null default 'New' check (status in ('New', 'Reviewing', 'Accepted', 'Rejected'));
alter table public.memberships add column if not exists consent_to_publish boolean not null default false;
alter table public.memberships add column if not exists paper_file_id uuid;
alter table public.memberships add column if not exists admin_notes text not null default '';
alter table public.memberships add column if not exists allow_resubmit boolean not null default false;
alter table public.memberships add column if not exists updated_at timestamptz not null default now();
create index if not exists idx_memberships_user_id on public.memberships (user_id);
create index if not exists idx_memberships_status on public.memberships (status);

-- 3. Research Papers (Past, Present, Future categories)
create table if not exists public.research_papers (
  id text primary key,
  title text not null,
  abstract text not null,
  authors text[] not null default '{}',
  department text not null check (department in ('BSc IDF', 'BSc', 'BCA', 'MCA')),
  academic_year text not null default '',
  category text not null check (category in ('Past', 'Present', 'Future')),
  keywords text[] not null default '{}',
  publication_status text not null default 'Submitted' check (
    publication_status in ('Draft', 'Submitted', 'Under Review', 'Approved', 'Rejected', 'Published', 'Archived')
  ),
  approval_status text not null default 'Pending' check (
    approval_status in ('Pending', 'Approved', 'Rejected')
  ),
  pdf_file_id uuid,
  cover_image_url text not null default '',
  submission_date timestamptz not null default now(),
  owner_id uuid references auth.users(id) on delete set null,
  consent_to_publish boolean not null default false,
  admin_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_research_papers_category on public.research_papers (category);
create index if not exists idx_research_papers_owner_id on public.research_papers (owner_id);
create index if not exists idx_research_papers_pub_status on public.research_papers (publication_status, approval_status);

-- 4. Private PDF File Metadata
create table if not exists public.paper_files (
  id uuid primary key,
  bucket text not null default 'research-papers',
  storage_path text not null unique,
  original_filename text not null,
  mime_type text not null default 'application/pdf',
  file_size bigint not null check (file_size > 0),
  uploaded_at timestamptz not null default now(),
  owner_id uuid references auth.users(id) on delete set null,
  membership_id text references public.memberships(reference_id) on delete set null,
  paper_id text references public.research_papers(id) on delete set null,
  approval_status text not null default 'Pending' check (
    approval_status in ('Pending', 'Approved', 'Rejected')
  )
);
create index if not exists idx_paper_files_owner_id on public.paper_files (owner_id);
create index if not exists idx_paper_files_paper_id on public.paper_files (paper_id);
create index if not exists idx_paper_files_membership_id on public.paper_files (membership_id);

-- 5. CMS Records (Projects, Announcements, Site Settings)
create table if not exists public.innosphere_cms (
  kind text not null check (kind in ('project', 'announcement', 'setting')),
  id text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (kind, id)
);
create index if not exists idx_innosphere_cms_kind on public.innosphere_cms (kind, created_at desc);

-- 6. Private Storage Bucket for Research Paper PDFs (10 MB max, PDF only)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('research-papers', 'research-papers', false, 10485760, array['application/pdf'])
on conflict (id) do nothing;

-- 7. Row Level Security on all new tables
alter table public.student_profiles enable row level security;
alter table public.research_papers enable row level security;
alter table public.paper_files enable row level security;
alter table public.innosphere_cms enable row level security;

revoke all on public.student_profiles from anon, authenticated;
grant select, insert, update on public.student_profiles to authenticated;
grant all on public.student_profiles to service_role;

revoke all on public.research_papers from anon, authenticated;
grant select on public.research_papers to anon, authenticated;
grant insert, update on public.research_papers to authenticated;
grant all on public.research_papers to service_role;

revoke all on public.paper_files from anon, authenticated;
grant select on public.paper_files to anon, authenticated;
grant all on public.paper_files to service_role;

revoke all on public.innosphere_cms from anon, authenticated;
grant all on public.innosphere_cms to service_role;

-- Additive RLS policies (guarded with pg_policies check; never drops existing policies)
do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'student_profiles' and policyname = 'student_profiles_select_own'
  ) then
    create policy "student_profiles_select_own"
      on public.student_profiles for select to authenticated
      using (auth.uid() = id);
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'student_profiles' and policyname = 'student_profiles_insert_own'
  ) then
    create policy "student_profiles_insert_own"
      on public.student_profiles for insert to authenticated
      with check (auth.uid() = id);
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'student_profiles' and policyname = 'student_profiles_update_own'
  ) then
    create policy "student_profiles_update_own"
      on public.student_profiles for update to authenticated
      using (auth.uid() = id) with check (auth.uid() = id);
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'research_papers' and policyname = 'research_papers_read_public_or_own'
  ) then
    create policy "research_papers_read_public_or_own"
      on public.research_papers for select to anon, authenticated
      using (
        (publication_status = 'Published' and approval_status = 'Approved')
        or (auth.uid() is not null and auth.uid() = owner_id)
      );
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'research_papers' and policyname = 'research_papers_insert_own'
  ) then
    create policy "research_papers_insert_own"
      on public.research_papers for insert to authenticated
      with check (
        auth.uid() = owner_id
        and approval_status = 'Pending'
        and publication_status in ('Draft', 'Submitted')
      );
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'paper_files' and policyname = 'paper_files_read_own_or_published'
  ) then
    create policy "paper_files_read_own_or_published"
      on public.paper_files for select to anon, authenticated
      using (
        (auth.uid() is not null and auth.uid() = owner_id)
        or (
          approval_status = 'Approved'
          and exists (
            select 1 from public.research_papers rp
            where rp.id = paper_files.paper_id
              and rp.publication_status = 'Published'
              and rp.approval_status = 'Approved'
          )
        )
      );
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'memberships' and policyname = 'memberships_student_select_own'
  ) then
    create policy "memberships_student_select_own"
      on public.memberships for select to authenticated
      using (auth.uid() = user_id);
  end if;
end $$;

commit;

-- ============================================================================
-- POST-MIGRATION VERIFICATION QUERIES
-- ============================================================================
-- SELECT count(*) AS preserved_memberships FROM public.memberships;
-- SELECT count(*) AS preserved_admins FROM public.innosphere_admins;
-- SELECT id, public FROM storage.buckets WHERE id IN ('innosphere-team', 'research-papers');
-- SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public' AND tablename IN ('student_profiles','research_papers','paper_files','innosphere_cms');

-- ============================================================================
-- ROLLBACK COMMENTS (manual only if needed; do not run in production lightly)
-- ============================================================================
-- DROP TABLE IF EXISTS public.innosphere_cms;
-- DROP TABLE IF EXISTS public.paper_files;
-- DROP TABLE IF EXISTS public.research_papers;
-- DROP TABLE IF EXISTS public.student_profiles;
-- ALTER TABLE public.memberships
--   DROP COLUMN IF EXISTS updated_at,
--   DROP COLUMN IF EXISTS allow_resubmit,
--   DROP COLUMN IF EXISTS admin_notes,
--   DROP COLUMN IF EXISTS paper_file_id,
--   DROP COLUMN IF EXISTS consent_to_publish,
--   DROP COLUMN IF EXISTS status,
--   DROP COLUMN IF EXISTS user_id;
