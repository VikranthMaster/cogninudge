# CogniNudge

Early dementia detection platform built with Next.js, TypeScript, Tailwind CSS, and Supabase.

## Setup

1. **Install dependencies**

```bash
cd cogninudge
npm install
```

2. **Configure Supabase**

Copy `.env.local.example` to `.env.local` and add your credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

3. **Run database migration**

Open the Supabase SQL Editor and run:

```
supabase/migrations/001_initial_schema.sql
```

This creates `profiles`, `user_answers`, and `sessions_history` tables with Row Level Security policies, plus a `profile-images` storage bucket.

4. **Start development server**

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## Auth Flow

| State | Redirect |
|-------|----------|
| Not logged in | `/login` |
| Logged in, profile incomplete | `/profile` |
| Logged in, profile complete | `/` (homepage) |

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (auth)/             # Login & signup
│   ├── profile/            # Profile completion
│   ├── auth/callback/      # Supabase OAuth callback
│   └── page.tsx            # Main app (post-login homepage)
├── components/
│   ├── layout/             # Topbar, Sidebar, AppShell
│   ├── views/              # All cog.html views ported to React
│   ├── profile/            # Profile form
│   └── ui/                 # Reusable UI components
├── data/                   # Assessment sets, roles, jokes (from cog.html)
├── lib/
│   ├── actions/            # Server actions (auth, profile, answers)
│   └── supabase/           # Supabase client setup
├── store/                  # Zustand state (app navigation + assessments)
└── types/                  # TypeScript types
supabase/migrations/        # SQL schema with RLS
```

## Features

- Full recreation of `cog.html` UI/UX (assessments, brain games, caregiver/clinician/researcher/admin views)
- Supabase authentication (sign up, login, logout)
- Profile completion with validation and optional image upload
- Real-time answer persistence to `user_answers` table
- Assessment progress restored on return
- Zustand state with localStorage persistence
- Route protection via middleware
- Toast notifications, loading states, form validation
