-- DevSphere CIT Chennai demo data
-- Run this in the Supabase SQL editor after creating the schema and RLS policies.
-- Demo password for every account below: DevSphere@123
--
-- Logins:
-- admin@citchennai.edu.in
-- advisor.cse@citchennai.edu.in
-- advisor.it@citchennai.edu.in
-- arjun.k@citchennai.edu.in
-- meera.s@citchennai.edu.in
-- rahul.v@citchennai.edu.in
-- nisha.p@citchennai.edu.in
-- sanjay.r@citchennai.edu.in
-- divya.m@citchennai.edu.in

create extension if not exists pgcrypto;

insert into auth.users (
  id,
  instance_id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at
)
values
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'admin@citchennai.edu.in', crypt('DevSphere@123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"CIT Admin"}', now(), now()),
  ('00000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'advisor.cse@citchennai.edu.in', crypt('DevSphere@123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Dr. Kavitha Raman"}', now(), now()),
  ('00000000-0000-0000-0000-000000000102', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'advisor.it@citchennai.edu.in', crypt('DevSphere@123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Prof. Suresh Narayanan"}', now(), now()),
  ('00000000-0000-0000-0000-000000000201', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'arjun.k@citchennai.edu.in', crypt('DevSphere@123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Arjun K"}', now(), now()),
  ('00000000-0000-0000-0000-000000000202', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'meera.s@citchennai.edu.in', crypt('DevSphere@123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Meera S"}', now(), now()),
  ('00000000-0000-0000-0000-000000000203', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'rahul.v@citchennai.edu.in', crypt('DevSphere@123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Rahul V"}', now(), now()),
  ('00000000-0000-0000-0000-000000000204', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'nisha.p@citchennai.edu.in', crypt('DevSphere@123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Nisha P"}', now(), now()),
  ('00000000-0000-0000-0000-000000000205', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'sanjay.r@citchennai.edu.in', crypt('DevSphere@123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Sanjay R"}', now(), now()),
  ('00000000-0000-0000-0000-000000000206', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'divya.m@citchennai.edu.in', crypt('DevSphere@123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Divya M"}', now(), now())
on conflict (id) do update set
  encrypted_password = excluded.encrypted_password,
  email_confirmed_at = excluded.email_confirmed_at,
  updated_at = now();

insert into auth.identities (
  id,
  user_id,
  provider_id,
  identity_data,
  provider,
  last_sign_in_at,
  created_at,
  updated_at
)
values
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'admin@citchennai.edu.in', '{"sub":"00000000-0000-0000-0000-000000000001","email":"admin@citchennai.edu.in"}', 'email', now(), now(), now()),
  ('00000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000101', 'advisor.cse@citchennai.edu.in', '{"sub":"00000000-0000-0000-0000-000000000101","email":"advisor.cse@citchennai.edu.in"}', 'email', now(), now(), now()),
  ('00000000-0000-0000-0000-000000000102', '00000000-0000-0000-0000-000000000102', 'advisor.it@citchennai.edu.in', '{"sub":"00000000-0000-0000-0000-000000000102","email":"advisor.it@citchennai.edu.in"}', 'email', now(), now(), now()),
  ('00000000-0000-0000-0000-000000000201', '00000000-0000-0000-0000-000000000201', 'arjun.k@citchennai.edu.in', '{"sub":"00000000-0000-0000-0000-000000000201","email":"arjun.k@citchennai.edu.in"}', 'email', now(), now(), now()),
  ('00000000-0000-0000-0000-000000000202', '00000000-0000-0000-0000-000000000202', 'meera.s@citchennai.edu.in', '{"sub":"00000000-0000-0000-0000-000000000202","email":"meera.s@citchennai.edu.in"}', 'email', now(), now(), now()),
  ('00000000-0000-0000-0000-000000000203', '00000000-0000-0000-0000-000000000203', 'rahul.v@citchennai.edu.in', '{"sub":"00000000-0000-0000-0000-000000000203","email":"rahul.v@citchennai.edu.in"}', 'email', now(), now(), now()),
  ('00000000-0000-0000-0000-000000000204', '00000000-0000-0000-0000-000000000204', 'nisha.p@citchennai.edu.in', '{"sub":"00000000-0000-0000-0000-000000000204","email":"nisha.p@citchennai.edu.in"}', 'email', now(), now(), now()),
  ('00000000-0000-0000-0000-000000000205', '00000000-0000-0000-0000-000000000205', 'sanjay.r@citchennai.edu.in', '{"sub":"00000000-0000-0000-0000-000000000205","email":"sanjay.r@citchennai.edu.in"}', 'email', now(), now(), now()),
  ('00000000-0000-0000-0000-000000000206', '00000000-0000-0000-0000-000000000206', 'divya.m@citchennai.edu.in', '{"sub":"00000000-0000-0000-0000-000000000206","email":"divya.m@citchennai.edu.in"}', 'email', now(), now(), now())
on conflict do nothing;

insert into profiles (
  id,
  full_name,
  email,
  department,
  year,
  section,
  role,
  advisor_id,
  github,
  linkedin,
  leetcode_username,
  portfolio,
  photo_url
)
values
  ('00000000-0000-0000-0000-000000000001', 'CIT Admin', 'admin@citchennai.edu.in', 'Administration', null, null, 'admin', null, null, null, null, null, null),
  ('00000000-0000-0000-0000-000000000101', 'Dr. Kavitha Raman', 'advisor.cse@citchennai.edu.in', 'Computer Science and Engineering', null, null, 'advisor', null, null, 'https://www.linkedin.com', null, null, null),
  ('00000000-0000-0000-0000-000000000102', 'Prof. Suresh Narayanan', 'advisor.it@citchennai.edu.in', 'Information Technology', null, null, 'advisor', null, null, 'https://www.linkedin.com', null, null, null),
  ('00000000-0000-0000-0000-000000000201', 'Arjun K', 'arjun.k@citchennai.edu.in', 'Computer Science and Engineering', 3, 'A', 'student', '00000000-0000-0000-0000-000000000101', 'https://github.com/arjunk-cit', 'https://www.linkedin.com/in/arjunk-cit', 'arjunkumar', 'https://arjunk.dev', null),
  ('00000000-0000-0000-0000-000000000202', 'Meera S', 'meera.s@citchennai.edu.in', 'Computer Science and Engineering', 2, 'B', 'student', '00000000-0000-0000-0000-000000000101', 'https://github.com/meeras-cit', 'https://www.linkedin.com/in/meeras-cit', 'meeras', 'https://meeras.dev', null),
  ('00000000-0000-0000-0000-000000000203', 'Rahul V', 'rahul.v@citchennai.edu.in', 'Artificial Intelligence and Data Science', 4, 'A', 'student', '00000000-0000-0000-0000-000000000101', 'https://github.com/rahulv-cit', 'https://www.linkedin.com/in/rahulv-cit', 'rahulv', 'https://rahulv.dev', null),
  ('00000000-0000-0000-0000-000000000204', 'Nisha P', 'nisha.p@citchennai.edu.in', 'Information Technology', 3, 'C', 'student', '00000000-0000-0000-0000-000000000102', 'https://github.com/nishap-cit', 'https://www.linkedin.com/in/nishap-cit', 'nishap', 'https://nishap.dev', null),
  ('00000000-0000-0000-0000-000000000205', 'Sanjay R', 'sanjay.r@citchennai.edu.in', 'Electronics and Communication Engineering', 2, 'A', 'student', '00000000-0000-0000-0000-000000000102', 'https://github.com/sanjayr-cit', 'https://www.linkedin.com/in/sanjayr-cit', 'sanjayr', 'https://sanjayr.dev', null),
  ('00000000-0000-0000-0000-000000000206', 'Divya M', 'divya.m@citchennai.edu.in', 'Information Technology', 4, 'B', 'student', '00000000-0000-0000-0000-000000000102', 'https://github.com/divyam-cit', 'https://www.linkedin.com/in/divyam-cit', 'divyam', 'https://divyam.dev', null)
on conflict (id) do update set
  full_name = excluded.full_name,
  email = excluded.email,
  department = excluded.department,
  year = excluded.year,
  section = excluded.section,
  role = excluded.role,
  advisor_id = excluded.advisor_id,
  github = excluded.github,
  linkedin = excluded.linkedin,
  leetcode_username = excluded.leetcode_username,
  portfolio = excluded.portfolio,
  photo_url = excluded.photo_url;

insert into hackathons (id, student_id, name, organizer, team_name, result, certificate_url, github_link, demo_link, date, verified, verified_by)
values
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000201', 'Smart India Hackathon Internal Round', 'CIT Chennai', 'ByteForge', 'Winner - selected for national nomination', null, 'https://github.com/arjunk-cit/sih-wastewise', 'https://wastewise-demo.vercel.app', '2026-02-14', true, '00000000-0000-0000-0000-000000000101'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000202', 'Hack4TN Mobility Challenge', 'Tamil Nadu Startup Mission', 'TransitIQ', 'Finalist', null, 'https://github.com/meeras-cit/transitiq', 'https://transitiq.vercel.app', '2026-03-08', false, null),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000203', 'AI for Campus Safety Hackathon', 'CIT AI Club', 'VisionGuard', 'First Prize', null, 'https://github.com/rahulv-cit/visionguard', 'https://visionguard-demo.vercel.app', '2026-01-27', true, '00000000-0000-0000-0000-000000000101'),
  ('10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000204', 'Cloud Native Buildathon', 'AWS User Group Chennai', 'DeployMate', 'Participation', null, 'https://github.com/nishap-cit/deploymate', null, '2026-04-19', false, null),
  ('10000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000206', 'Women in Tech Innovation Sprint', 'CIT Chennai', 'EduPulse', 'Winner', null, 'https://github.com/divyam-cit/edupulse', 'https://edupulse.vercel.app', '2026-05-03', true, '00000000-0000-0000-0000-000000000102'),
  ('10000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000205', 'Embedded Systems Design Sprint', 'IEEE CIT Student Branch', 'SignalStack', 'Runner Up', null, 'https://github.com/sanjayr-cit/signalstack', null, '2026-03-22', true, '00000000-0000-0000-0000-000000000102')
on conflict (id) do update set verified = excluded.verified, verified_by = excluded.verified_by;

insert into projects (id, student_id, name, description, tech_stack, github_link, live_demo, status, verified, verified_by)
values
  ('20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000201', 'WasteWise Campus', 'AI-assisted waste segregation and pickup routing for campus facilities.', array['React','Python','FastAPI','PostgreSQL'], 'https://github.com/arjunk-cit/wastewise-campus', 'https://wastewise-campus.vercel.app', 'completed', true, '00000000-0000-0000-0000-000000000101'),
  ('20000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000202', 'TransitIQ', 'Student transport occupancy and route insight dashboard.', array['TypeScript','React','Supabase'], 'https://github.com/meeras-cit/transitiq', 'https://transitiq.vercel.app', 'ongoing', false, null),
  ('20000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000203', 'VisionGuard', 'Computer vision prototype for restricted-zone alerts.', array['Python','OpenCV','TensorFlow','Streamlit'], 'https://github.com/rahulv-cit/visionguard', null, 'completed', true, '00000000-0000-0000-0000-000000000101'),
  ('20000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000204', 'DeployMate', 'One-click deployment checklist and monitoring tool for student teams.', array['React','Node.js','Docker'], 'https://github.com/nishap-cit/deploymate', null, 'ongoing', false, null),
  ('20000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000205', 'SignalStack', 'IoT signal visualization kit for electronics lab experiments.', array['C++','Python','MQTT','React'], 'https://github.com/sanjayr-cit/signalstack', null, 'completed', true, '00000000-0000-0000-0000-000000000102'),
  ('20000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000206', 'EduPulse', 'Learning analytics dashboard for mentoring sessions.', array['React','Supabase','Recharts'], 'https://github.com/divyam-cit/edupulse', 'https://edupulse.vercel.app', 'completed', true, '00000000-0000-0000-0000-000000000102')
on conflict (id) do update set verified = excluded.verified, verified_by = excluded.verified_by;

insert into certificates (id, student_id, name, issuer, file_url, issued_date, verified, verified_by)
values
  ('30000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000201', 'AWS Cloud Foundations', 'AWS Academy', 'https://example.com/certificates/arjun-aws.pdf', '2026-01-12', true, '00000000-0000-0000-0000-000000000101'),
  ('30000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000202', 'React Advanced Patterns', 'Coursera', 'https://example.com/certificates/meera-react.pdf', '2026-02-24', false, null),
  ('30000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000203', 'Machine Learning Specialization', 'DeepLearning.AI', 'https://example.com/certificates/rahul-ml.pdf', '2025-12-17', true, '00000000-0000-0000-0000-000000000101'),
  ('30000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000204', 'Docker Essentials', 'IBM SkillsBuild', 'https://example.com/certificates/nisha-docker.pdf', '2026-04-02', false, null),
  ('30000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000205', 'Embedded C Programming', 'NPTEL', 'https://example.com/certificates/sanjay-embedded.pdf', '2026-03-11', true, '00000000-0000-0000-0000-000000000102'),
  ('30000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000206', 'Data Visualization with React', 'Udemy', 'https://example.com/certificates/divya-dataviz.pdf', '2026-05-29', true, '00000000-0000-0000-0000-000000000102')
on conflict (id) do update set verified = excluded.verified, verified_by = excluded.verified_by;

insert into achievements (id, student_id, type, title, description, proof_url, date, verified)
values
  ('40000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000201', 'open_source', 'Merged PR in Supabase UI Kit', 'Contributed accessibility improvements to a reusable component.', 'https://github.com/example/pr/101', '2026-02-02', true),
  ('40000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000202', 'competition', 'Top 5 in UI Design Sprint', 'Designed a student transport dashboard prototype.', 'https://example.com/proof/meera-ui', '2026-03-11', false),
  ('40000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000203', 'paper_published', 'Campus Safety Vision Paper', 'Published a short paper on low-cost camera analytics for campus safety.', 'https://example.com/papers/visionguard', '2026-01-19', true),
  ('40000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000204', 'internship', 'Cloud Intern at Chennai SaaS Startup', 'Worked on deployment automation and observability.', 'https://example.com/proof/nisha-internship', '2026-05-10', false),
  ('40000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000205', 'patent', 'IoT Lab Signal Capture Fixture', 'Filed a provisional patent for an educational signal capture device.', 'https://example.com/proof/sanjay-patent', '2026-04-05', true),
  ('40000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000206', 'hackathon_winner', 'Women in Tech Innovation Sprint Winner', 'Built EduPulse for mentoring and student progress reviews.', 'https://example.com/proof/divya-winner', '2026-05-03', true)
on conflict (id) do update set verified = excluded.verified;

insert into notifications (id, title, body, target_role, created_by)
values
  ('50000000-0000-0000-0000-000000000001', 'Internal SIH registration open', 'Teams can submit problem statements and abstracts before Friday 5 PM.', 'student', '00000000-0000-0000-0000-000000000001'),
  ('50000000-0000-0000-0000-000000000002', 'Advisor verification drive', 'Please review pending proofs for your assigned students this week.', 'advisor', '00000000-0000-0000-0000-000000000001'),
  ('50000000-0000-0000-0000-000000000003', 'Portfolio review clinic', 'Final-year students can attend the portfolio review clinic in Lab 3.', 'all', '00000000-0000-0000-0000-000000000001')
on conflict (id) do update set
  title = excluded.title,
  body = excluded.body,
  target_role = excluded.target_role,
  created_by = excluded.created_by;

-- Upcoming campus events (shown on login page)
insert into hackathons (id, student_id, name, organizer, team_name, result, certificate_url, github_link, demo_link, date, verified, verified_by)
values
  ('10000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000201', 'Smart India Hackathon 2026', 'MoE India', 'ByteForge', 'Registered', null, null, null, '2026-08-15', false, null),
  ('10000000-0000-0000-0000-000000000102', '00000000-0000-0000-0000-000000000202', 'CIT Code Sprint', 'CIT Chennai', 'TBD', 'Registered', null, null, null, '2026-07-20', false, null),
  ('10000000-0000-0000-0000-000000000103', '00000000-0000-0000-0000-000000000203', 'AI/ML Build Week', 'CIT AI Club', 'VisionGuard', 'Registered', null, null, null, '2026-09-05', false, null)
on conflict (id) do update set
  name = excluded.name,
  organizer = excluded.organizer,
  date = excluded.date;
