-- DevSphere database tables (run first in Supabase SQL Editor)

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

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true), ('certificates', 'certificates', true)
on conflict (id) do update set public = excluded.public;
