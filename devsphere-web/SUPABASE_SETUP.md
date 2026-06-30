# DevSphere + Supabase setup (beginner guide)

DevSphere is a **student achievement tracker** for CIT Chennai. The React app talks to **Supabase**, which is a hosted backend that gives you:

| Supabase piece | What it does in DevSphere |
|---|---|
| **Auth** | Email/password login (who you are) |
| **Database (PostgreSQL)** | Stores profiles, projects, hackathons, certificates, achievements |
| **Row Level Security (RLS)** | Rules so students only see their data; advisors see their students; admins see all |
| **Storage** | Optional file uploads (avatars, certificate PDFs) |

Think of Supabase as **Firebase, but with a real SQL database** behind it.

## One-time setup in Supabase dashboard

1. Open [supabase.com](https://supabase.com) and sign in.
2. Open your project (or create one).
3. Go to **Project Settings → API** and copy:
   - **Project URL** → `VITE_SUPABASE_URL` (example: `https://abc123.supabase.co` — no `/rest/v1/` at the end)
   - **anon public key** → `VITE_SUPABASE_ANON_KEY`
4. Paste both into `devsphere-web/.env.local`.
5. Go to **SQL Editor** and run these files **in order**:
   1. `supabase/migrations/0000_schema.sql` — creates tables
   2. `supabase/migrations/0001_rls_policies.sql` — security rules
   3. `supabase/migrations/0002_public_preview.sql` — login page preview data
   4. `supabase/demo_seed.sql` — demo users and sample data

## Run the app locally

```bash
cd devsphere-web
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Demo logins (after running demo_seed.sql)

Password for every account: **DevSphere@123**

| Role | Email |
|---|---|
| Student | `arjun.k@citchennai.edu.in` |
| Advisor | `advisor.cse@citchennai.edu.in` |
| Admin | `admin@citchennai.edu.in` |

More students: `meera.s@`, `rahul.v@`, `nisha.p@`, `sanjay.r@`, `divya.m@` — all `@citchennai.edu.in`.

## What each table stores

- **profiles** — name, department, year, role (student/advisor/admin), GitHub, LinkedIn
- **hackathons** — events you competed in, results, verification status
- **projects** — personal/academic projects with tech stack and links
- **certificates** — course/cert uploads
- **achievements** — internships, papers, open source, etc.
- **notifications** — campus announcements by role

## Troubleshooting

- **Login fails** → Run `demo_seed.sql` again; confirm email/password; check `.env.local` URL has no trailing path.
- **Empty dashboard** → Seed data not loaded, or RLS policies not applied.
- **Login page widgets empty** → Run `0002_public_preview.sql` and ensure hackathon dates are in the future or verified wins exist.
