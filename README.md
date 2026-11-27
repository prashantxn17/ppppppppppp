# CampusNotes — Smart College Learning & Resource Sharing Platform

CampusNotes is a full-stack college academic resource sharing platform built with **React, Vite, Tailwind CSS, Lucide Icons, and Supabase** (with an automatic interactive demo mode when Supabase credentials are not yet configured).

## Features

- **Student Authentication & Profiles**: Sign up, sign in, password recovery, and academic profile management (college, course, branch, semester).
- **Student Dashboard**: Personalized overview showing total uploaded notes, saved bookmarks, download history, recently viewed materials, and latest campus uploads.
- **Study Material Management**: Upload PDFs and academic files with title, subject, college, course, branch, semester, and category (`Notes`, `Assignments`, `PYQs`, `Practical Files`).
- **Search & Explore**: Real-time keyword/subject search, multi-filter controls (college, course, branch, semester, category), and sorting by latest, most downloaded, or highest rated.
- **Interactive PDF Preview & Downloads**: Built-in document preview modal, instant PDF download, download counter, and personal download history log.
- **Ratings, Reviews & Moderation**: 5-star ratings and reviews, bookmark saving, content reporting, in-app notifications, and an **Admin Console** to approve/reject uploads, resolve reports, remove inappropriate files, and manage students.
- **Light & Dark Mode**: Responsive desktop sidebar + mobile drawer UI in a navy, white, and violet color palette.

---

## Project Folder Structure

```text
campusnotes/
├── index.html
├── metadata.json
├── package.json
├── vercel.json
├── .env.example
├── README.md
├── supabase/
│   └── schema.sql                 # PostgreSQL tables, triggers, storage & RLS policies
└── src/
    ├── main.tsx                   # App entry point
    ├── index.css                  # Tailwind CSS v4 + dark theme setup
    ├── App.tsx                    # Root layout, navigation & view router
    ├── types/
    │   └── index.ts               # TypeScript interfaces & constants
    ├── lib/
    │   └── supabase.ts            # Supabase client & environment detection
    ├── data/
    │   └── demoData.ts            # Seed data + client-side PDF generator
    ├── context/
    │   └── AppContext.tsx         # Auth, resources, bookmarks, admin & theme state
    └── components/
        ├── AuthModal.tsx          # Login, Register & Forgot Password modal
        ├── Sidebar.tsx            # Responsive navigation sidebar
        ├── TopBar.tsx             # Header search, notifications & quick actions
        ├── DashboardView.tsx      # Student overview, KPIs & recent activity
        ├── ExploreView.tsx        # Search, multi-filters & resource grid
        ├── UploadView.tsx         # Study material upload form
        ├── BookmarksView.tsx      # Saved resources manager
        ├── DownloadsView.tsx      # Download history log
        ├── ProfileView.tsx        # Student profile & my uploads management
        ├── AdminView.tsx          # Admin moderation, reports & user management
        └── ResourcePreviewModal.tsx # PDF preview, ratings, reviews & reporting
```

---

## Local Setup Instructions

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Configure environment variables** (optional — the app runs in full demo mode without keys):
   ```bash
   cp .env.example .env
   ```
   Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from your Supabase project settings. **Never** place your `service_role` key in frontend code.
3. **Start the development server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

---

## Supabase Database & Storage Setup

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase Dashboard.
3. Copy and run the entire contents of `supabase/schema.sql`. This creates:
   - Tables: `colleges`, `profiles`, `subjects`, `resources`, `bookmarks`, `downloads`, `reviews`, `reports`, `notifications`.
   - Automatic triggers for new user profiles, download counters, and rating averages.
   - Row Level Security (RLS) policies protecting student and admin operations.
   - Public storage bucket `study-materials` with authenticated upload policies.
4. In **Authentication → URL Configuration**, add your local (`http://localhost:3000`) and Vercel production URLs to Redirect URLs.
5. To promote a registered user to Admin, run in the SQL Editor:
   ```sql
   UPDATE public.profiles SET role = 'admin' WHERE email = 'your-admin@college.edu';
   ```

---

## Deploying to Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the repository in [Vercel](https://vercel.com/new).
3. Keep the framework preset as **Vite** (`Build Command: npm run build`, `Output Directory: dist`).
4. Add environment variables in Vercel Project Settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Click **Deploy**. `vercel.json` is already included to handle client-side routing seamlessly.
