create extension if not exists pgcrypto;

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  department text,
  year int,
  section text,
  role text check (role in ('student', 'advisor', 'admin')),
  advisor_id uuid references profiles(id),
  github text,
  linkedin text,
  leetcode_username text,
  portfolio text,
  photo_url text,
  created_at timestamp default now()
);

create table if not exists hackathons (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references profiles(id) on delete cascade,
  name text,
  organizer text,
  team_name text,
  result text,
  certificate_url text,
  github_link text,
  demo_link text,
  date date,
  verified boolean default false,
  verified_by uuid references profiles(id),
  created_at timestamp default now()
);

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references profiles(id) on delete cascade,
  name text,
  description text,
  tech_stack text[],
  github_link text,
  live_demo text,
  status text check (status in ('ongoing', 'completed')),
  verified boolean default false,
  verified_by uuid references profiles(id),
  created_at timestamp default now()
);

create table if not exists certificates (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references profiles(id) on delete cascade,
  name text,
  issuer text,
  file_url text,
  issued_date date,
  verified boolean default false,
  verified_by uuid references profiles(id),
  created_at timestamp default now()
);

create table if not exists achievements (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references profiles(id) on delete cascade,
  type text check (type in ('hackathon_winner', 'paper_published', 'internship', 'open_source', 'patent', 'competition')),
  title text,
  description text,
  proof_url text,
  date date,
  verified boolean default false,
  created_at timestamp default now()
);

create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  title text,
  body text,
  target_role text check (target_role in ('all', 'student', 'advisor', 'admin')),
  created_by uuid references profiles(id),
  created_at timestamp default now()
);

create index if not exists profiles_role_idx on profiles(role);
create index if not exists profiles_advisor_idx on profiles(advisor_id);
create index if not exists hackathons_student_idx on hackathons(student_id);
create index if not exists projects_student_idx on projects(student_id);
create index if not exists certificates_student_idx on certificates(student_id);
create index if not exists achievements_student_idx on achievements(student_id);

alter table profiles enable row level security;
alter table hackathons enable row level security;
alter table projects enable row level security;
alter table certificates enable row level security;
alter table achievements enable row level security;
alter table notifications enable row level security;

create or replace function public.current_role()
returns text
language sql
security definer
set search_path = public
as $$
  select role from profiles where id = auth.uid()
$$;

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select coalesce(public.current_role() = 'admin', false)
$$;

create or replace function public.is_advisor_for(student uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from profiles
    where id = student
      and advisor_id = auth.uid()
      and public.current_role() = 'advisor'
  )
$$;

drop policy if exists profiles_read on profiles;
create policy profiles_read on profiles for select using (
  id = auth.uid()
  or public.is_admin()
  or advisor_id = auth.uid()
);

drop policy if exists profiles_insert_admin on profiles;
create policy profiles_insert_admin on profiles for insert with check (public.is_admin());

drop policy if exists profiles_update_self_admin_advisor on profiles;
create policy profiles_update_self_admin_advisor on profiles for update using (
  id = auth.uid() or public.is_admin()
) with check (
  id = auth.uid() or public.is_admin()
);

drop policy if exists hackathons_read on hackathons;
create policy hackathons_read on hackathons for select using (
  student_id = auth.uid() or public.is_advisor_for(student_id) or public.is_admin()
);

drop policy if exists hackathons_insert_student on hackathons;
create policy hackathons_insert_student on hackathons for insert with check (student_id = auth.uid());

drop policy if exists hackathons_update_owner_advisor_admin on hackathons;
create policy hackathons_update_owner_advisor_admin on hackathons for update using (
  (student_id = auth.uid() and verified = false) or public.is_advisor_for(student_id) or public.is_admin()
);

drop policy if exists hackathons_delete_owner_admin on hackathons;
create policy hackathons_delete_owner_admin on hackathons for delete using (
  (student_id = auth.uid() and verified = false) or public.is_admin()
);

drop policy if exists projects_read on projects;
create policy projects_read on projects for select using (
  student_id = auth.uid() or public.is_advisor_for(student_id) or public.is_admin()
);

drop policy if exists projects_insert_student on projects;
create policy projects_insert_student on projects for insert with check (student_id = auth.uid());

drop policy if exists projects_update_owner_advisor_admin on projects;
create policy projects_update_owner_advisor_admin on projects for update using (
  (student_id = auth.uid() and verified = false) or public.is_advisor_for(student_id) or public.is_admin()
);

drop policy if exists projects_delete_owner_admin on projects;
create policy projects_delete_owner_admin on projects for delete using (
  (student_id = auth.uid() and verified = false) or public.is_admin()
);

drop policy if exists certificates_read on certificates;
create policy certificates_read on certificates for select using (
  student_id = auth.uid() or public.is_advisor_for(student_id) or public.is_admin()
);

drop policy if exists certificates_insert_student on certificates;
create policy certificates_insert_student on certificates for insert with check (student_id = auth.uid());

drop policy if exists certificates_update_owner_advisor_admin on certificates;
create policy certificates_update_owner_advisor_admin on certificates for update using (
  (student_id = auth.uid() and verified = false) or public.is_advisor_for(student_id) or public.is_admin()
);

drop policy if exists achievements_read on achievements;
create policy achievements_read on achievements for select using (
  student_id = auth.uid() or public.is_advisor_for(student_id) or public.is_admin()
);

drop policy if exists achievements_insert_student on achievements;
create policy achievements_insert_student on achievements for insert with check (student_id = auth.uid());

drop policy if exists achievements_update_owner_admin on achievements;
create policy achievements_update_owner_admin on achievements for update using (
  student_id = auth.uid() or public.is_admin()
);

drop policy if exists notifications_read_target on notifications;
create policy notifications_read_target on notifications for select using (
  target_role = 'all' or target_role = public.current_role() or public.is_admin()
);

drop policy if exists notifications_insert_staff on notifications;
create policy notifications_insert_staff on notifications for insert with check (
  public.current_role() in ('advisor', 'admin')
);

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true), ('certificates', 'certificates', true)
on conflict (id) do update set public = excluded.public;
