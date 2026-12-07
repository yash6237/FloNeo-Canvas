# Canvas — an LTNC interface builder demo

A working implementation of the loop **describe → generate → edit → own**, built as a direct response to FloNeo's LTNC AI app-builder mission.

Describe an interface in plain language. A real AI provider turns it into a validated page spec. The page renders instantly on a live canvas. Click any element to edit it, change the theme, reorder sections, rewrite a section with AI, undo/redo, save it to a cloud workspace with **version history**, **publish a public link**, or export a clean standalone HTML file.

![stack](https://img.shields.io/badge/React-19-61dafb) ![stack](https://img.shields.io/badge/TypeScript-5-3178c6) ![stack](https://img.shields.io/badge/Vite-6-646cff) ![stack](https://img.shields.io/badge/Three.js-R3F-black) ![stack](https://img.shields.io/badge/Express-5-000000) ![stack](https://img.shields.io/badge/Prisma-6-2d3748)

## Why this exists

FloNeo's pitch is control after generation. This demo proves the same loop end to end:

- **Real generation** — a backend calls Groq / Gemini / OpenRouter / Mistral and validates the answer against a strict schema.
- **Never dead-ends** — if every provider is down or rate-limited, a local heuristic generator still returns a usable starting page.
- **Direct editing** — inline editable text, a layers panel, an inspector, live theme tokens, undo/redo. No re-prompting for small changes.
- **It behaves like a product** — accounts, stored projects, a version timeline with restore, public publish links, shareable canvas URLs.
- **Ownership** — export the whole thing as one portable HTML file.

## Features

**Generation**
- Prompt bar with a model selector and per-provider status.
- Structured schema: `hero`, `features`, `stats`, `pricing`, `testimonial`, `faq`, `form`, `gallery`, `cta`.
- Strict normalisation (unknown types rejected, accents validated, ids made unique, section cap).
- JSON repair for weaker models (code fences, trailing commas, smart quotes).

**Editor**
- Live canvas with desktop / tablet / mobile widths and a 3D tilt mode.
- Inline editing (double-click any text), layers with drag-to-reorder, duplicate / delete / move, add section.
- Theme controls: accent swatches + custom picker, light / dark mode.
- **Undo / redo** with coalesced typing history, autosaved working draft.
- **AI rewrite** for a single section ("make it warmer and more premium") via `POST /api/refine`.
- **Command palette** (`Ctrl+K`), keyboard shortcuts (`Ctrl+Z`, `Ctrl+S`, `Ctrl+E`).
- Shareable canvas link with the whole schema encoded in the URL.

**Cloud**
- Email/password accounts — scrypt hashing, HMAC-signed httpOnly cookie session.
- Project dashboard; every save writes a **version snapshot**; restore from the timeline (restoring keeps a copy).
- **Publish** to a public, stable URL (`/p/:slug`) rendered server-side with OG tags and a view counter.
- Per-row authorization: you can only read or change your own projects.

**Platform**
- 3D hero (React Three Fiber) with a graceful non-WebGL fallback.
- Multi-provider fallback chain → local generator; honest provider/latency reporting.
- Rate limiting, request timeouts, API-key redaction in logs, error boundary.
- Unit tests, a real-browser smoke test, Docker images, GitHub Actions CI.

## Stack

| Layer | Tech |
|---|---|
| Frontend | React 19, TypeScript, Vite 6, Tailwind CSS 3 |
| 3D | Three.js, @react-three/fiber, @react-three/drei |
| Motion / icons | Framer Motion, lucide-react |
| Backend | Node.js, Express 5, REST |
| Data | Prisma 6 — SQLite by default, PostgreSQL variant included |
| Auth | scrypt password hashing + signed httpOnly cookie |
| AI | Groq, Gemini, OpenRouter, Mistral + local heuristic fallback |
| Tooling | Vitest, Puppeteer smoke test, Docker, GitHub Actions |

## Run it

```bash
npm install
# create .env from .env.example, add at least one provider key
npx prisma generate
npx prisma db push
npm run dev
```

- Web: http://localhost:5173
- API: http://127.0.0.1:3001

On Windows you can double-click `start.cmd`.

Production build (Express serves `dist/` and the API from one process):

```bash
npm run build
npm start          # http://127.0.0.1:3001
```

### Docker

```bash
docker compose up --build                  # SQLite on a volume
docker compose -f docker-compose.postgres.yml up --build   # real PostgreSQL 16
```

### PostgreSQL (the exact FloNeo stack)

```bash
npm run db:postgres     # switch prisma/schema.prisma to the Postgres variant
# set DATABASE_URL="postgresql://canvas:canvas@localhost:5432/canvas?schema=public"
npx prisma generate
npx prisma db push
npm run db:sqlite       # switch back to zero-setup SQLite
```

## Environment

`server/providers.mjs` and `server/auth.mjs` read from `.env` (never committed):

```env
GROQ_API_KEY=
GEMINI_API_KEY=
OPENROUTER_API_KEY=
MISTRAL_API_KEY=
DATABASE_URL="file:./dev.db"
AUTH_SECRET=            # signs the session cookie
PORT=3001
```

Any one provider key is enough. With none, the app still works through the local generator.

## API

| Method | Route | Auth | Purpose |
|---|---|---|---|
| GET | `/api/health` | — | Providers, DB status, feature flags |
| POST | `/api/generate` | — | `{ prompt, model }` → validated `schema` + provider metadata |
| POST | `/api/refine` | — | `{ idea, section, instruction }` → rewritten section |
| POST | `/api/auth/register` | — | `{ name, email, password }` → user + session cookie |
| POST | `/api/auth/login` | — | `{ email, password }` → session cookie |
| POST | `/api/auth/logout` | — | Clears the cookie |
| GET | `/api/auth/me` | cookie | Current user or `null` |
| GET | `/api/projects` | ✅ | Your projects |
| POST | `/api/projects` | ✅ | Create a project + first version |
| GET | `/api/projects/:id` | ✅ | Project + version history |
| PUT | `/api/projects/:id` | ✅ | Update schema/name, write a version |
| DELETE | `/api/projects/:id` | ✅ | Delete project (cascades versions + publish) |
| POST | `/api/projects/:id/restore` | ✅ | Restore a version snapshot |
| POST | `/api/projects/:id/publish` | ✅ | Publish / re-publish a public slug |
| DELETE | `/api/projects/:id/publish` | ✅ | Take the public page down |
| GET | `/p/:slug` | — | Public server-rendered page |

`model` accepts `auto` (default), `groq`, `gemini`, `openrouter`, `mistral`. The generate response always reports the provider that actually answered, its model, latency and whether the local fallback was used — the UI never lies about where a build came from.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | API + Vite together |
| `npm run build` | Typecheck + production build |
| `npm start` | Serve `dist/` + API on :3001 |
| `npm test` | Vitest unit tests |
| `npm run smoke` | Headless-Chrome end-to-end run (needs a dev server) |
| `npm run verify` | Tests + build + isolated API smoke on port 3101 |
| `npm run db:push` / `db:generate` | Prisma schema + client |
| `npm run db:postgres` / `db:sqlite` | Switch database flavour |

## Project layout

```
floneo-canvas/
├─ server/
│  ├─ index.mjs      Express API: auth, projects, versions, publish, refine, static
│  ├─ auth.mjs       scrypt hashing + HMAC cookie sessions + requireAuth
│  ├─ db.mjs         Prisma singleton, schema parse/stringify, DTOs
│  ├─ providers.mjs  Groq / Gemini / OpenRouter / Mistral + JSON extract/repair
│  ├─ schema.mjs     Prompt, normalisation, section validation
│  ├─ fallback.mjs   Keyword-aware local generator (never fails)
│  └─ render.mjs     Self-contained HTML renderer for published pages
├─ prisma/
│  ├─ schema.prisma           SQLite (default dev)
│  ├─ schema.postgres.prisma  PostgreSQL variant for the FloNeo stack
│  └─ dev.db                  Local dev database (gitignored)
├─ src/
│  ├─ App.tsx        Page composition, history, cloud state, shortcuts
│  ├─ components/    Hero3D, Studio, SectionRenderer, Inspector, PromptBar,
│  │                 AuthModal, PublishModal, ProjectsModal, VersionPanel,
│  │                 CommandPalette, Modal, ErrorBoundary, Nav, Footer
│  └─ lib/           api, cloud, share, exportHtml, storage, demo
├─ scripts/          smoke.mjs, verify.mjs, use-postgres.mjs
├─ tests/            schema, providers, renderer, share codec
├─ Dockerfile · docker-compose.yml · docker-compose.postgres.yml
├─ .github/workflows/ci.yml
└─ CHECKLIST.md      Internshala posting → implementation matrix
```

## Design decisions

- **Strict JSON schema, then normalise.** The model's output is never trusted blindly: every section is type-checked, clamped and re-identified before it reaches the UI.
- **Fallback is a feature.** A demo that breaks when a free tier hits a 429 is not a demo. The local generator guarantees a result.
- **Editing is local.** Inline edits, undo/redo and inspector changes happen in React state and never cost a model call — the same argument FloNeo makes about the canvas.
- **Versions are cheap.** Every schema save is a snapshot row; restore creates a new snapshot so nothing is ever destroyed.
- **Deployment-friendly data layer.** SQLite keeps the demo one command away; the Postgres schema proves the production path.

## What I would change about FloNeo

FloNeo already wins on control after generation. The next unlock is a **persistent design system**: reusable components and tokens that carry across every page a user builds, so a change to "primary button" updates the whole project instead of one screen. Pair that with a visible version history and a diff of what the model changed on each run, and the canvas stops being a series of pages and starts feeling like a product.

## Notes

- Keys live only in `.env` (gitignored) and are read only by the server; errors are redacted before logging.
- Every published page escapes user text before rendering.
- This is an independent demo, not affiliated with FloNeo Technologies.
- OpenRouter's `:free` model can be rate-limited upstream and the Mistral key may be expired; the auto chain handles both and reports the provider that actually answered.
- See `CHECKLIST.md` for the requirement-by-requirement status, `DEMO_SCRIPT.md` for a 2–3 minute walkthrough, and `HANDOFF.md` for the full state of the project.
