-- InnoSphere Premium Remodel (Incremental, Idempotent, Reversible Migration)
-- Preserves all existing tables, memberships (7+ rows), innosphere_admins, and storage objects.

begin;

-- 1. Standardize memberships with roll_number, mobile_number, program (BCA, MCA, BSc)
alter table public.memberships add column if not exists roll_number text not null default '';
alter table public.memberships add column if not exists mobile_number text not null default '';
alter table public.memberships add column if not exists program text not null default '';
create index if not exists idx_memberships_roll_number on public.memberships (roll_number);

-- Normalize existing recognized BSc variations in memberships without losing historical rows
update public.memberships
set program = 'BSc'
where program = '' and department ~* '^bsc\b';

-- 2. Extend research_papers for UICSA Research Repository & Role-based Review Workflow
alter table public.research_papers add column if not exists student_authors text[] not null default '{}';
alter table public.research_papers add column if not exists faculty_authors text[] not null default '{}';
alter table public.research_papers add column if not exists faculty_mentor text not null default '';
alter table public.research_papers add column if not exists program text not null default 'BCA';
alter table public.research_papers add column if not exists publication_year text not null default '';
alter table public.research_papers add column if not exists doi text not null default '';
alter table public.research_papers add column if not exists external_url text not null default '';
alter table public.research_papers add column if not exists view_count integer not null default 0;
alter table public.research_papers add column if not exists download_count integer not null default 0;
alter table public.research_papers add column if not exists reviewer_feedback text not null default '';

-- Relax legacy department/category/status checks on research_papers if present, then add updated constraints
alter table public.research_papers drop constraint if exists research_papers_department_check;
alter table public.research_papers drop constraint if exists research_papers_publication_status_check;
alter table public.research_papers add constraint research_papers_publication_status_check
  check (publication_status in ('Draft', 'Submitted', 'Under Review', 'Revision Requested', 'Approved', 'Rejected', 'Published', 'Archived'));

-- 3. Trusted server-side Faculty Allowlist (never assigned client-side)
create table if not exists public.innosphere_faculty (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique check (email = lower(trim(email))),
  full_name text not null default '',
  designation text not null default 'Faculty Coordinator',
  created_at timestamptz not null default now()
);
alter table public.innosphere_faculty enable row level security;
revoke all on public.innosphere_faculty from anon, authenticated;
grant all on public.innosphere_faculty to service_role;

-- 4. Contact & Support Inquiries
create table if not exists public.contact_inquiries (
  id text primary key,
  full_name text not null,
  email text not null,
  subject text not null,
  category text not null check (category in ('Membership', 'Research Paper', 'Technical Support', 'Events', 'Collaboration', 'Other')),
  message text not null,
  status text not null default 'Open' check (status in ('Open', 'Resolved')),
  created_at timestamptz not null default now()
);
alter table public.contact_inquiries enable row level security;
revoke all on public.contact_inquiries from anon, authenticated;
grant all on public.contact_inquiries to service_role;

-- 5. Admin Audit History
create table if not exists public.audit_logs (
  id text primary key,
  actor_role text not null,
  action text not null,
  target_id text not null default '',
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists idx_audit_logs_created_at on public.audit_logs (created_at desc);
alter table public.audit_logs enable row level security;
revoke all on public.audit_logs from anon, authenticated;
grant all on public.audit_logs to service_role;

-- 6. Update research-papers bucket size limit to 25 MB (26214400 bytes)
update storage.buckets
set file_size_limit = 26214400
where id = 'research-papers';

commit;

-- ============================================================================
-- ROLLBACK COMMENTS (manual only)
-- ============================================================================
-- DROP TABLE IF EXISTS public.audit_logs;
-- DROP TABLE IF EXISTS public.contact_inquiries;
-- DROP TABLE IF EXISTS public.innosphere_faculty;
