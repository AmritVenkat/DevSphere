<<<<<<< HEAD
# DevSphere Setup & Execution Guide

DevSphere is a campus developer growth and achievement management platform for CIT Chennai. The project is split into two components connecting to a shared Supabase backend:
1. **React Web Frontend** (`devsphere-web/`): The primary SPA dashboard for students, advisors, and administrators.
2. **Streamlit Python Backend** (`devsphere/`): An alternative backend/dashboard for administration and campus analytics.

This document guides you through installing prerequisites, setting up the database, configuring environment credentials, installing dependencies, and running both applications.

---

## 📋 Prerequisites
Before setting up the project, make sure you have the following installed on your machine:
*   **Node.js** (v18.x or higher) -> [Download Node.js](https://nodejs.org/)
*   **Python** (v3.8 to v3.12) -> [Download Python](https://www.python.org/)
*   **npm** (usually bundled with Node.js)
*   **Git** (for version control)

---

## 🛠️ Step 1: Supabase Database Setup

Both the React frontend and Streamlit backend connect to a Supabase project. You can use a free project hosted on [supabase.com](https://supabase.com).

### 1. Create a Supabase Project
1. Log in to [supabase.com](https://supabase.com) and create a new project.
2. Retrieve your **Project URL** and **API Keys**:
   * Go to **Project Settings** -> **API**.
   * Copy the **Project URL** (e.g., `https://xxxxxx.supabase.co`).
   * Copy the **anon public** API key.

### 2. Configure Database Schema & RLS Policies
Navigate to the **SQL Editor** in your Supabase dashboard and run the SQL migration files located in `devsphere-web/supabase/` in the following sequence:

1.  **[0000_schema.sql](file:///c:/Users/Taarakeshwaar%20Sankar/Documents/DevSphere/devsphere-web/supabase/migrations/0000_schema.sql)**: Builds the main tables (`profiles`, `hackathons`, `projects`, `certificates`, `achievements`, `notifications`) and initializes storage buckets (`avatars`, `certificates`).
2.  **[0001_rls_policies.sql](file:///c:/Users/Taarakeshwaar%20Sankar/Documents/DevSphere/devsphere-web/supabase/migrations/0001_rls_policies.sql)**: Sets up database security constraints so students can only view/edit their own data, advisors can view/approve their assigned students' records, and admins have full override access.
3.  **[0002_public_preview.sql](file:///c:/Users/Taarakeshwaar%20Sankar/Documents/DevSphere/devsphere-web/supabase/migrations/0002_public_preview.sql)**: Configures landing page permissions allowing anonymous preview queries.
4.  **[demo_seed.sql](file:///c:/Users/Taarakeshwaar%20Sankar/Documents/DevSphere/devsphere-web/supabase/demo_seed.sql)**: Seeds standard demo accounts and entries.

---

## 💻 Step 2: Setting Up the React Web Frontend (`devsphere-web`)

### 1. Environment Configuration
Create a file named `.env.local` inside the `devsphere-web/` directory and populate it with your Supabase credentials:
```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-api-key
```

### 2. Install Dependencies
Open your terminal, navigate to the React web app directory, and install the npm packages:
```powershell
cd devsphere-web
npm install
```
*Key dependencies installed:*
*   `@supabase/supabase-js` (Supabase API connection)
*   `@tanstack/react-query` (Server cache management)
*   `react-router-dom` (Application routing)
*   `react-hook-form` + `zod` (Form handling and validations)
*   `tailwindcss` (Modern styling)

### 3. Run the App
Start the Vite development server:
```powershell
npm run dev
```
Open [http://localhost:5173/](http://localhost:5173/) in your web browser.

---

## 🐍 Step 3: Setting Up the Streamlit Python App (`devsphere`)

### 1. Environment Configuration
Configure credentials for the Python app by editing the secrets file at `devsphere/.streamlit/secrets.toml`:
```toml
SUPABASE_URL = "https://your-project-ref.supabase.co"
SUPABASE_KEY = "your-anon-public-api-key"
```

### 2. Install Dependencies
Open a new terminal, navigate to the Python app directory, and install requirements from `requirements.txt`:
```powershell
cd devsphere
pip install -r requirements.txt
```
*Libraries defined in requirements.txt:*
*   `streamlit`: The web application library.
*   `supabase`: Python client for Supabase.
*   `python-dotenv`: Environment variable loader.
*   `pandas`: Dataframe management for metrics.
*   `requests`: Calling public APIs.
*   `Pillow`: Loading media and avatars.

### 3. Run the App
Start the Streamlit application:
```powershell
streamlit run app.py
```
Open [http://localhost:8501/](http://localhost:8501/) in your web browser.

---

## 🔑 Demo Login Credentials
Use the following credentials to log in (password is identical for all users):

**Password:** `DevSphere@123`

| Role | Email |
| :--- | :--- |
| **Student** | `arjun.k@citchennai.edu.in` |
| **Advisor** | `advisor.cse@citchennai.edu.in` |
| **Admin** | `admin@citchennai.edu.in` |
=======
# DevSphere
DevSphere is an open-source Developer Growth Platform that empowers colleges to manage student technical achievements, hackathons, projects, certifications, and coding profiles through role-based dashboards for Students, Advisors, and Administrators.
>>>>>>> 301486d531152ba43ad36ce05cfb47b509027123
