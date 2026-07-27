# Ledger — AI-Powered Tax Platform (Case Study Prototype)

A clickable full-stack prototype covering all 10 challenges in the GreenGrowth CPAs AI Engineer case study,
built to also exhibit the specific stack called out in that job's description.

## Architecture

```
tax-platform/
├── app/, components/, lib/     ← Next.js 14 (TypeScript, Tailwind) frontend — what the case study grades
├── backend/                    ← Flask + SQLAlchemy + Postgres REST API — matches the JD's stack
│   ├── app.py                  ← routes
│   ├── models.py                ← ORM models (returns, documents, fields, tasks)
│   ├── schema.sql               ← raw SQL DDL (Postgres)
│   ├── ai_wrapper.py            ← real Anthropic Claude API call, graceful fallback if no key
│   ├── automation.py            ← rule-based expense categorizer + prioritization scoring
│   └── seed.py                   ← populates demo data
└── docker-compose.yml          ← Flask + Postgres, one command to run both
```

**Why two stacks in one repo:** the case study explicitly grades the frontend and says to fake the backend.
The JD, separately, asks for exactly this: *"Exposure to OpenAI, Anthropic, Groq, or Gemini APIs,"* a
*"Python/Flask/Postgresql monolith,"* SQL, and *"automating accounting processes."* The Next.js app runs
standalone with zero setup (all mock data, per the case study's own advice); the Flask/Postgres/Anthropic
layer sits alongside it as an optional real backend you can point the frontend at, to demonstrate that stack
specifically for this job.

## How to run it locally

**Frontend only (matches exactly what the case study asks for):**
```bash
npm install
npm run dev
```
Open http://localhost:3000 → `/login` → pick a demo user. Works with zero setup, all data is mocked in `lib/mockData.ts`.

**Frontend + real Flask/Postgres/LLM backend (matches the JD's stack):**
```bash
# Optional: enable a real LLM call instead of the canned fallback.
# Groq is free, no billing required: console.groq.com -> API Keys
cp .env.example .env
# then edit .env and paste your GROQ_API_KEY in

# One command, real Postgres included:
docker compose up --build

# In a second terminal, seed it:
docker compose exec backend python seed.py

# Then run the frontend pointed at it:
cp .env.local.example .env.local
npm run dev
```
Now open the app, go to any return → **AI Review** tab → "Ask the real backend to explain this field" —
that button calls Next.js → Flask → (Anthropic Claude, if `ANTHROPIC_API_KEY` is set) → back to the browser.
Without a key it still returns a real HTTP round-trip with a graceful canned response, so the demo never breaks.

**Backend only, without Docker (SQLite, no Postgres needed):**
```bash
cd backend
pip install -r requirements.txt
python seed.py
python app.py
```

## Deploying it for free (so you can submit a hosted link)

**Frontend → Vercel** (fastest path for Next.js, free tier):
1. Push this folder to a GitHub repo.
2. vercel.com → "Add New Project" → import the repo → Deploy. Live in ~1 minute, no config needed.

**Backend → Render or Fly.io free tier** (if you want the live Flask/Anthropic demo to work on the hosted link,
not just localhost):
1. Render.com → "New Web Service" → point at `/backend`, it'll pick up the `Dockerfile` automatically.
2. Add a free Render Postgres instance and set `DATABASE_URL` to it; optionally set `ANTHROPIC_API_KEY`.
3. Set `NEXT_PUBLIC_BACKEND_URL` in your Vercel project's env vars to the Render URL, redeploy.

**Backend → AWS Lightsail** (mirrors the JD's own "AWS Lightsail/Ubuntu Linux" line exactly, if you want to
show that specific piece of experience):
1. Spin up a Lightsail Ubuntu instance, install Docker, `git clone` this repo.
2. `docker compose up -d --build` on the instance; open port 5000 in the Lightsail firewall.
3. Point `NEXT_PUBLIC_BACKEND_URL` at the instance's static IP.

## Demo logins (password-free, just click)

| Login | Role(s) | What it shows |
|---|---|---|
| Dana Kim | Client | A return mid-progress, one open question waiting on her |
| Marcus Ortega | Business owner | Entity-type framing for a business return |
| Priya Singh | Preparer **+** Client | Same person has both a work queue *and* her own personal return |
| Alan Chen | Reviewer | Firm-wide "stuck in review" view |
| Renee Lopez | Admin | Staff workload across the firm |
| Jordan Park | Seasonal staff | Narrower, single-purpose dashboard |

## What's real vs. simulated

**Real, in the frontend:**
- All navigation, routing, deep-linking, role switching (Next.js App Router + React context)
- Search/filter/pagination over 240+ generated fake returns
- Dashboard ranking is a genuine scoring function (`lib/mockData.ts: scoreReturn()`)
- The clickable-vs-editable interaction system is one shared component reused everywhere

**Real, in the backend (this is the part built specifically to match the JD):**
- Flask REST API on top of SQLAlchemy models, running against Postgres (`docker compose up`) or SQLite locally
- A genuine LLM API call in `ai_wrapper.py` — tries **Groq first** (free, no billing
  required — get a key at console.groq.com), then Anthropic if you'd rather use that,
  with a deterministic fallback if neither key is set (never breaks the demo either way)
- A real rule-based expense classifier (`automation.py: categorize_expense`) — not fabricated output
- The same prioritization scoring logic ported to Python server-side (`automation.py: score_return`), so
  frontend and backend agree on "what should I work on right now"
- Raw SQL schema (`backend/schema.sql`) alongside the ORM models, for the JD's SQL requirement specifically

**Simulated / fabricated on purpose (per the case study's own guidance elsewhere):**
- Document "OCR" — source documents and highlighted regions are hardcoded, not a real parser
- Most AI confidence scores, recommendations, and warnings in the main UI are hand-written fake data shaped
  like plausible model output (the one *live* AI call is the "Ask the real backend" button in the AI Review tab)
- Messages, threads, and task seed data
- "Login" is a picker with no password — no real auth

## One deliberate design decision worth calling out

Every role lands on the **same** return-workspace component (`app/returns/[id]/page.tsx`) rather than six
separate UIs. What changes is what's rendered inside it — internal notes hidden from clients, confidence
scores shown only to staff, status labels reworded per audience — not a fork of the whole product. That's
the direct answer to Challenge 05 (one product, six roles) and Challenge 06 (status meaning the same thing
to everyone) at once.

## Tech stack

**Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS
**Backend:** Python, Flask, SQLAlchemy, PostgreSQL (SQLite fallback), Anthropic Claude API, Docker
**Deploy targets used above:** Vercel (frontend), Render/Fly.io or AWS Lightsail (backend)

