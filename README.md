# FitTrack AI – Smart BMI, Bodybuilding, Workout & Diet Planner

A complete personal fitness web app: accurate BMI, goal-based calorie & macro targets, an interactive **3D human muscle model**, muscle-specific exercises with animations, a personalised workout planner, an **Indian veg / egg / non-veg diet planner**, a 30-day challenge, daily tracking, progress charts, body measurements, private progress photos and an AI fitness assistant.

Built with **React 19 + TypeScript + Vite + Tailwind CSS 4**, **React Three Fiber / drei** (3D), **Recharts** (charts), **React Router** (HashRouter), optional **Supabase** (auth + database) and a **server-side OpenAI proxy**.

> It works with **zero setup**: all data is saved in the browser (localStorage + IndexedDB for photos), and the AI assistant falls back to a built-in rule-based coach when no OpenAI key is configured.

---

## 1. Quick start (Windows / macOS / Linux)

Requirements: [Node.js 20+](https://nodejs.org) (LTS).

```bash
npm install          # install dependencies
npm run dev          # start the app → http://localhost:5173
```

To also run the AI proxy during development (second terminal):

```bash
npm run dev:ai       # API on http://localhost:8787 (Vite forwards /api to it)
```

Production build:

```bash
npm run build        # type-check + build to dist/
npm run server       # serves dist/ + /api/chat on http://localhost:8787
# or: npm start      (build + server in one step)
npm run build:single # one self-contained HTML file in release-single/ (opens by double-click)
```

End-to-end test (Playwright, uses an installed Chrome):

```bash
npm run build && npm run test:e2e
```

## 2. Features

| Section | What it does |
|---|---|
| **Home** | Dashboard: BMI, calorie & protein targets, today's workout and meals, checklist, challenge progress |
| **BMI Calculator** | BMI = kg / m² to 2 decimals, WHO adult categories, healthy weight range, animated gauge, history chart, screening disclaimer (incl. South-Asian note) |
| **Fitness Goals** | Gain / lose / maintain, target weight & timeline with a safe-rate check; **Mifflin–St Jeor BMR × activity factor**; ~18 % deficit (capped at 750 kcal and never below BMR) or ~8–10 % surplus; protein 1.6–2.0 g/kg (reference weight used when BMI ≥ 30); fat 25 %; fibre 14 g/1000 kcal |
| **3D Body Model** | Procedural 3D humanoid (no external assets) with 13 clickable muscle groups – chest, shoulders, biceps, triceps, forearms, abs, obliques, back, lats, glutes, quadriceps, hamstrings, calves. Front/back view, drag to rotate, pinch/scroll to zoom, hover & selection highlight. Selecting a muscle shows exercises with animated movement illustrations, steps, sets/reps/rest, difficulty, common mistakes and beginner/intermediate/advanced alternatives |
| **Workout Planner** | 3-day full body, 4-day upper/lower or 5-day PPL + U/L by experience; picks exercises by equipment, experience, injuries and focus muscles; fits your daily minutes; warm-up, cool-down, cardio finisher for fat loss, rest & active-recovery days; checks that no muscle is trained hard on consecutive days; 4-week progressive overload |
| **Diet Planner** | 7 meal slots (breakfast, mid-morning, lunch, evening, pre-workout, post-workout, dinner) with timings, quantities, kcal / protein / carbs / fat / fibre; idli, dosa, oats, eggs, rice, chapati, millet, dal, rajma, chicken, fish, paneer, curd, buttermilk, sprouts, fruit…; respects veg/egg/non-veg and allergies (dairy, gluten, egg, fish, peanut, tree nuts, soy); portions scaled to your calories and protein boosters added when needed; swap any meal |
| **30-Day Challenge** | Every day: exercises, target muscles, sets, reps, duration, full meal plan, calorie, protein, water, steps, sleep and recovery instructions; rest days; difficulty rises weekly; Day 29 re-test, check-ins on days 7/14/21/30 |
| **Daily Tracker** | Workout / diet / protein / water / sleep checkboxes plus weight, calories, protein, water, duration, steps, sleep and notes – **auto-saved** |
| **Progress Reports** | Day 1–30 charts for weight, BMI, calories, protein, water, workout duration, steps and sleep; adherence heat-map; body measurements (chest, waist, hips, shoulders, biceps, thighs, calves) compared on days 1, 7, 14, 21, 30; **private** progress photos (compressed, stored only on the device) |
| **AI Fitness Assistant** | Chat that sends your profile, goal, targets, focus muscles, today's plan and recent logs to the AI; can apply adjustments (±100 kcal, avoid knee/back/shoulder exercises, open a muscle). Built-in coach works offline |
| **Profile** | All personal inputs, demo data, JSON export/import, reset, optional cloud sign-in |

Dark & light mode, black/white/green/blue palette, mobile bottom navigation, print-friendly plans.

## 3. OpenAI (optional)

The key is **only** used on the server – it is never bundled into the browser code.

1. Copy `.env.example` to `.env` and set `OPENAI_API_KEY=sk-...` (optional `OPENAI_MODEL`, default `gpt-4o-mini`; `OPENAI_BASE_URL` for any OpenAI-compatible provider).
2. Run `npm run dev:ai` (development) or `npm run server` (production).
3. The assistant header changes from "Built-in coach" to "OpenAI connected".

Serverless equivalents are included: `netlify/functions/chat.mts` (+ `netlify.toml`) and `api/chat.ts`, `api/health.ts` for Vercel.

## 4. Supabase (optional cloud sync + login)

1. Create a free project at <https://supabase.com>.
2. Dashboard → **SQL Editor** → paste `supabase/schema.sql` → **Run**. This creates `app_state`, `profiles`, `bmi_history`, `daily_logs`, `measurements` with Row Level Security (each user sees only their own rows).
3. Dashboard → **Project Settings → API**: copy the Project URL and the `anon` public key into `.env`:
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```
4. Rebuild (`npm run build`). A sign-in / sign-up box appears on the Profile page; data then syncs automatically (photos always stay on the device).

## 5. Deploy

**Netlify** – push this folder to GitHub → "Add new site → Import" → build `npm run build`, publish `dist` (already in `netlify.toml`). Add `OPENAI_API_KEY` (and the Supabase vars) under Site settings → Environment variables. Or drag the `dist/` folder onto <https://app.netlify.com/drop> for a static-only deploy (built-in coach).

**Vercel** – "New Project → Import" → framework Vite (see `vercel.json`). Add the same environment variables. `api/chat.ts` becomes `/api/chat` automatically.

**Any static host / your college server** – upload the contents of `dist/`. The app uses relative paths and a HashRouter, so it works from any sub-folder. Only the AI proxy needs Node (or use the built-in coach).

## 6. Project structure

```
src/
  App.tsx              layout, navigation, routes (HashRouter in main.tsx)
  lib/calc.ts          BMI, WHO categories, Mifflin–St Jeor, targets, goal safety check
  lib/workout.ts       workout planner (splits, selection, overload, recovery checks)
  lib/diet.ts          Indian meal planner (scaling, allergies, protein boosters)
  lib/challenge.ts     30-day challenge generator
  lib/coach.ts         AI context builder + offline rule-based coach
  lib/store.tsx        app state, autosave, demo data, Supabase sync
  lib/photos.ts        IndexedDB photo storage + compression
  lib/supabase.ts      optional Supabase adapter
  data/exercises.ts    13 muscle groups, 45+ exercises
  data/foods.ts        Indian food database & meal templates
  components/          BodyModel (3D), ExerciseAnim (SVG animations), Gauge, cards
  pages/               the 11 sections
server/                Express server + OpenAI proxy
netlify/, api/         serverless versions of the proxy
supabase/schema.sql    database schema with RLS
tests/e2e.mjs          Playwright smoke test
```

## 7. Safety

FitTrack AI provides general fitness education, not medical advice. BMI is a screening tool and does not measure body fat or diagnose disease. Calorie targets are estimates. Rates are kept moderate (fat loss ≤ ~1 % body weight/week, muscle gain ≤ 0.5 kg/week). Anyone with a medical condition, injury, pregnancy or on medication should consult a doctor or physiotherapist before starting.
