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
SCORING_SERVICE_URL=http://localhost:8008
```

3. **Run database migrations**

Open the Supabase SQL Editor and run:

```
supabase/migrations/001_initial_schema.sql
```

Then manually review and run:

```
supabase/migrations/003_ai_scoring.sql
```

This creates `profiles`, `user_answers`, and `sessions_history` tables with Row Level Security policies, plus the `profile-images`, `assessment-audio`, `assessment-drawings`, and `assessment-photos` storage buckets and the AI scoring fields on `user_answers`.

4. **Start local scoring stack**

Pull the local Ollama text model (used for sentence and abstraction judging):

```bash
ollama pull qwen2.5:7b
```

Install system dependencies for OCR (handwriting scoring):

```bash
# On Ubuntu/Debian
sudo apt-get install tesseract-ocr

# On macOS
brew install tesseract
```

Start the scoring service from the sibling repo:

```bash
cd ../cogninudge-scoring-service
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --port 8008
```

> **Note:** On first launch, the scoring service downloads the CLIP model
> (`openai/clip-vit-base-patch32`, ~600 MB) from Hugging Face. This is
> cached locally in `~/.cache/huggingface` so subsequent starts are fast.
> The first drawing-scoring request may be slow while this download
> completes — this is normal, not a hang.

5. **Start development server**

```bash
cd cogninudge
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
