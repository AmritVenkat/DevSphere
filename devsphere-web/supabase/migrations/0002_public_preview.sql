-- Lets the login page show upcoming hackathons and leaderboard before sign-in.
-- RLS policies combine with OR, so logged-in users keep their existing access.

drop policy if exists hackathons_public_upcoming on hackathons;
create policy hackathons_public_upcoming on hackathons for select
  using (date >= current_date);

drop policy if exists hackathons_public_verified on hackathons;
create policy hackathons_public_verified on hackathons for select
  using (verified = true);

drop policy if exists profiles_public_students on profiles;
create policy profiles_public_students on profiles for select
  using (role = 'student');
