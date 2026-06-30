alter table profiles enable row level security;
alter table hackathons enable row level security;
alter table projects enable row level security;
alter table certificates enable row level security;
alter table achievements enable row level security;
alter table notifications enable row level security;

create or replace function public.current_profile_role()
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
  select coalesce(public.current_profile_role() = 'admin', false)
$$;

create or replace function public.is_advisor_for(student uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from profiles
    where id = student
      and advisor_id = auth.uid()
      and public.current_profile_role() = 'advisor'
  )
$$;

drop policy if exists profiles_select_scope on profiles;
create policy profiles_select_scope on profiles for select using (
  id = auth.uid()
  or advisor_id = auth.uid()
  or public.is_admin()
);

drop policy if exists profiles_insert_admin on profiles;
create policy profiles_insert_admin on profiles for insert with check (public.is_admin());

drop policy if exists profiles_update_scope on profiles;
create policy profiles_update_scope on profiles for update using (
  id = auth.uid() or public.is_admin()
) with check (
  id = auth.uid() or public.is_admin()
);

drop policy if exists hackathons_select_scope on hackathons;
create policy hackathons_select_scope on hackathons for select using (
  student_id = auth.uid()
  or public.is_advisor_for(student_id)
  or public.is_admin()
);

drop policy if exists hackathons_insert_student on hackathons;
create policy hackathons_insert_student on hackathons for insert with check (student_id = auth.uid());

drop policy if exists hackathons_update_scope on hackathons;
create policy hackathons_update_scope on hackathons for update using (
  (student_id = auth.uid() and verified = false)
  or public.is_advisor_for(student_id)
  or public.is_admin()
);

drop policy if exists hackathons_delete_unverified_owner on hackathons;
create policy hackathons_delete_unverified_owner on hackathons for delete using (
  (student_id = auth.uid() and verified = false)
  or public.is_admin()
);

drop policy if exists projects_select_scope on projects;
create policy projects_select_scope on projects for select using (
  student_id = auth.uid()
  or public.is_advisor_for(student_id)
  or public.is_admin()
);

drop policy if exists projects_insert_student on projects;
create policy projects_insert_student on projects for insert with check (student_id = auth.uid());

drop policy if exists projects_update_scope on projects;
create policy projects_update_scope on projects for update using (
  (student_id = auth.uid() and verified = false)
  or public.is_advisor_for(student_id)
  or public.is_admin()
);

drop policy if exists projects_delete_unverified_owner on projects;
create policy projects_delete_unverified_owner on projects for delete using (
  (student_id = auth.uid() and verified = false)
  or public.is_admin()
);

drop policy if exists certificates_select_scope on certificates;
create policy certificates_select_scope on certificates for select using (
  student_id = auth.uid()
  or public.is_advisor_for(student_id)
  or public.is_admin()
);

drop policy if exists certificates_insert_student on certificates;
create policy certificates_insert_student on certificates for insert with check (student_id = auth.uid());

drop policy if exists certificates_update_scope on certificates;
create policy certificates_update_scope on certificates for update using (
  (student_id = auth.uid() and verified = false)
  or public.is_advisor_for(student_id)
  or public.is_admin()
);

drop policy if exists certificates_delete_unverified_owner on certificates;
create policy certificates_delete_unverified_owner on certificates for delete using (
  (student_id = auth.uid() and verified = false)
  or public.is_admin()
);

drop policy if exists achievements_select_scope on achievements;
create policy achievements_select_scope on achievements for select using (
  student_id = auth.uid()
  or public.is_advisor_for(student_id)
  or public.is_admin()
);

drop policy if exists achievements_insert_student on achievements;
create policy achievements_insert_student on achievements for insert with check (student_id = auth.uid());

drop policy if exists achievements_update_scope on achievements;
create policy achievements_update_scope on achievements for update using (
  student_id = auth.uid()
  or public.is_advisor_for(student_id)
  or public.is_admin()
);

drop policy if exists notifications_select_target on notifications;
create policy notifications_select_target on notifications for select using (
  target_role = 'all'
  or target_role = public.current_profile_role()
  or public.is_admin()
);

drop policy if exists notifications_insert_staff on notifications;
create policy notifications_insert_staff on notifications for insert with check (
  public.current_profile_role() in ('advisor', 'admin')
);
