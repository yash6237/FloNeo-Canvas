# Floneo Canvas — Build Handoff

> Read this first. Everything needed to run, verify and continue the project is here.

**Updated:** 2026-12-04 (v2 — full-stack upgrade)
**Project:** `C:\Users\Yash\floneo-canvas`
**What it is:** A working "describe → generate → edit → own" AI interface builder with accounts, version history and public publish links, built as a direct response to FloNeo's LTNC app-builder mission (Internshala Full Stack internship).

---

## 1. TL;DR

A production-quality demo that:

1. Takes a one-line idea,
2. Calls a real AI provider (Groq / Gemini / OpenRouter / Mistral) through an Express backend,
3. Returns a validated structured page schema,
4. Renders it as a live, inline-editable page inside a 3D-tilted browser frame,
5. Lets you edit text, theme, sections, rewrite a section with AI, undo/redo, add/duplicate/reorder,
6. Saves it locally or to a cloud workspace with version history,
7. Publishes a public link at `/p/:slug`,
8. Exports a clean standalone HTML file.

It also has a **local heuristic generator** so the demo never breaks when a free tier is rate-limited.

**Verified working (2026-12-04):**

| Check | Result |
|---|---|
| `npx tsc --noEmit` | clean |
| `npm run build` | ✅ main 465.64 kB + lazy Hero3D 879.27 kB |
| `npm test` | ✅ 24 tests / 4 files |
| `npm run smoke` (real Chrome) | ✅ 17/17 checks |
| Backend E2E | ✅ register → project → version → publish → `/p/:slug` → restore → refine → unauth 401 → logout |
| Public page | ✅ 200, escaped self-contained HTML, view counter |

---

## 2. Exact locations (all paths)

### Project

| What | Path |
|---|---|
| Project root | `C:\Users\Yash\floneo-canvas` |
| Page composition / state | `C:\Users\Yash\floneo-canvas\src\App.tsx` |
| 3D hero scene | `C:\Users\Yash\floneo-canvas\src\components\Hero3D.tsx` |
| Prompt + model selector | `C:\Users\Yash\floneo-canvas\src\components\PromptBar.tsx` |
| Studio (layers/preview/panels) | `C:\Users\Yash\floneo-canvas\src\components\Studio.tsx` |
| Live page + inline editing | `C:\Users\Yash\floneo-canvas\src\components\SectionRenderer.tsx` |
| Property editor | `C:\Users\Yash\floneo-canvas\src\components\Inspector.tsx` |
| Auth / publish / projects / versions | `src\components\AuthModal.tsx`, `PublishModal.tsx`, `ProjectsModal.tsx`, `VersionPanel.tsx` |
| Command palette / modal / error boundary | `src\components\CommandPalette.tsx`, `Modal.tsx`, `ErrorBoundary.tsx` |
| Nav / Footer | `C:\Users\Yash\floneo-canvas\src\components\Nav.tsx`, `Footer.tsx` |
| Types | `C:\Users\Yash\floneo-canvas\src\types.ts` |
| API client | `C:\Users\Yash\floneo-canvas\src\lib\api.ts` |
| Cloud client + refine | `C:\Users\Yash\floneo-canvas\src\lib\cloud.ts` |
| Share-link codec | `C:\Users\Yash\floneo-canvas\src\lib\share.ts` |
| HTML export | `C:\Users\Yash\floneo-canvas\src\lib\exportHtml.ts` |
| Local save/load/draft | `C:\Users\Yash\floneo-canvas\src\lib\storage.ts` |
| Demo schema | `C:\Users\Yash\floneo-canvas\src\lib\demo.ts` |
| Backend entry / routes | `C:\Users\Yash\floneo-canvas\server\index.mjs` |
| Auth (scrypt + cookie) | `C:\Users\Yash\floneo-canvas\server\auth.mjs` |
| Prisma singleton + DTOs | `C:\Users\Yash\floneo-canvas\server\db.mjs` |
| Public-page renderer | `C:\Users\Yash\floneo-canvas\server\render.mjs` |
| Provider callers + JSON repair | `C:\Users\Yash\floneo-canvas\server\providers.mjs` |
| Prompt + schema validation | `C:\Users\Yash\floneo-canvas\server\schema.mjs` |
| Local fallback generator | `C:\Users\Yash\floneo-canvas\server\fallback.mjs` |
| Prisma models | `prisma\schema.prisma` (SQLite) · `prisma\schema.postgres.prisma` (Postgres) |
| Dev database | `prisma\dev.db` (gitignored) |
| Secrets (gitignored) | `C:\Users\Yash\floneo-canvas\.env` |
| Env template | `C:\Users\Yash\floneo-canvas\.env.example` |
| Internshala matrix | `C:\Users\Yash\floneo-canvas\CHECKLIST.md` |
| README / docs | `C:\Users\Yash\floneo-canvas\README.md` |
| Docker | `Dockerfile`, `docker-compose.yml`, `docker-compose.postgres.yml` |
| CI | `.github\workflows\ci.yml` |
| Tests / E2E / verify | `tests\*`, `scripts\smoke.mjs`, `scripts\verify.mjs`, `scripts\use-postgres.mjs` |
| Demo walkthrough | `C:\Users\Yash\floneo-canvas\DEMO_SCRIPT.md` |
| Double-click launcher | `C:\Users\Yash\floneo-canvas\start.cmd` |
| Built output | `C:\Users\Yash\floneo-canvas\dist` |

### Copies of this handoff (so it's easy to find)

| Copy | Path |
|---|---|
| Docs folder | `C:\Users\Yash\OneDrive\Pictures\Documents\impdoc\self\Floneo_Canvas_Handoff.md` |
| Desktop pointer | `C:\Users\Yash\OneDrive\Desktop\Floneo_Canvas_START_HERE.md` |

### Related existing resources (not modified)

| Resource | Path |
|---|---|
| All API keys | `C:\Users\Yash\.agent-config\api-keys.env` |
| Provider routing notes | `C:\Users\Yash\.agent-config\routing-rules.md` |
| System map | `C:\Users\Yash\.agent-config\system-map.md` |
| Free-provider rotation helper | `C:\Users\Yash\.agent-config\rotation\free-rotation.ps1` |
| Interview prep | `C:\Users\Yash\OneDrive\Desktop\INTERVIEW_PREP_2MIN.md` |

---

## 3. How to run

```powershell
cd C:\Users\Yash\floneo-canvas
npm run dev
```

- Web: http://localhost:5173
- API: http://127.0.0.1:3001

Or double-click `start.cmd`.

Production:

```powershell
npm run build
npm start
```

Then everything is at http://127.0.0.1:3001 (SPA + API + `/p/:slug`).

`.env` already contains the working keys and `AUTH_SECRET` (never printed, gitignored).

Quick checks:

```powershell
Invoke-RestMethod http://127.0.0.1:3001/api/health | ConvertTo-Json -Depth 5
$b = @{ prompt='A booking page for my studio'; model='auto' } | ConvertTo-Json
Invoke-RestMethod http://127.0.0.1:3001/api/generate -Method Post -ContentType 'application/json' -Body $b
npm test
npm run smoke
npm run verify       # tests + build + isolated API smoke on :3101
```

---

## 4. Status checklist (v2)

| Area | Status |
|---|---|
| Project scaffold + deps | ✅ done |
| 3D hero (Three.js/R3F, non-WebGL fallback) | ✅ done |
| Prompt bar + model selector + provider status | ✅ done |
| Express backend + 4 providers + JSON repair | ✅ done |
| Provider fallback chain + local generator | ✅ done |
| Strict schema normalisation | ✅ done |
| Live page renderer (9 section types) | ✅ done |
| Inline editing (double-click text) | ✅ done |
| Layers panel + drag reorder + duplicate + delete/add/move | ✅ done |
| Inspector (project, section, items, theme) | ✅ done |
| Undo/redo + command palette + autosaved draft | ✅ done |
| AI single-section rewrite (`/api/refine`) | ✅ done |
| Accounts: scrypt + signed httpOnly cookie | ✅ done |
| Authorization (per-user project ownership) | ✅ done |
| Prisma models + SQLite dev DB | ✅ done |
| Postgres schema + compose variant | ✅ done |
| Version history + restore | ✅ done |
| Publish `/p/:slug` + view counter + OG tags | ✅ done |
| Share link (schema encoded in URL) | ✅ done |
| Local save/load + standalone HTML export | ✅ done |
| Unit tests (24) + browser E2E (17/17) | ✅ done |
| One-command verify script | ✅ done (`npm run verify`) |
| Docker + GitHub Actions CI | ✅ done |
| Internshala requirement checklist | ✅ done — `CHECKLIST.md` |
| Deploy to public URL | 🟢 live (temporary tunnel): https://phoenix-likelihood-contest-electoral.trycloudflare.com — permanent host still recommended |
| GitHub repo push | ⬜ not done (needs Yash's explicit OK) |
| Demo video | ⬜ optional (posting does not ask for it) |

---

## 5. Architecture in one screen

```
Browser (React 19 + TS + Tailwind)
  ├─ PromptBar ──POST /api/generate──► Express (server/index.mjs)
  │                                     ├─ providers.mjs → Groq/Gemini/OpenRouter/Mistral
  │                                     ├─ schema.mjs    → extract + repair + normalise
  │                                     └─ fallback.mjs  → local generator (never fails)
  ├─ Studio → SectionRenderer (live page, inline edit, 3D tilt)
  │          → Inspector / VersionPanel (tabs)
  ├─ App state: history (undo/redo), drafts, cloud session
  ├─ cloud.ts → auth / projects / versions / publish / refine
  └─ exportHtml.ts → download one standalone .html

Prisma (SQLite dev / Postgres prod):
  User ─1:N─ Project ─1:N─ Version
                    └─1:1─ Publish (slug + views)

Public: GET /p/:slug → server/render.mjs → escaped standalone HTML
```

Schema:

```ts
{
  title, tagline,
  theme: { accent: '#hex', mode: 'dark' | 'light' },
  sections: [{
    id, type: 'hero'|'features'|'stats'|'pricing'|'testimonial'|'faq'|'form'|'gallery'|'cta',
    eyebrow?, heading, subheading?, items?: [{ id, title, text }], cta?: { label }
  }]
}
```

---

## 6. How to continue (highest value first)

1. **Deploy a public link** — Render / Fly.io / small EC2 (Dockerfile is ready). Keep keys server-side only. **Ask Yash before uploading** (privacy rule).
2. **`git init` + push** so GitHub Actions CI actually runs (needs go-ahead).
3. **Demo video (2–3 min)** — *optional*, not required by the posting; script ready in `C:\Users\Yash\floneo-canvas\DEMO_SCRIPT.md`.
4. **Optional good-to-haves from the posting:** Redis-backed rate limiter, WebSocket presence, S3 export storage. The current rate limiter has the same call shape, so Redis is a small swap.
5. **Next.js** — the only requirement marked 🟡. Rewriting Vite/React to Next.js App Router is possible but large; the UI is already React 19 + TS + Tailwind and public pages are server-rendered by Express.

---

## 7. Known issues / caveats

- **OpenRouter** `baidu/ernie-5.5-flash-preview:free` is often `429` upstream; free-tier limit, not a code bug.
- **Mistral** key currently returns `401 Invalid API Key` (expired). Replace in `.env` if wanted.
- In-memory rate limit resets on restart and is per-process; Redis is the production answer.
- `localStorage` draft/builds are per-browser; cloud projects sync across browsers after sign-in.
- `AUTH_SECRET` has an insecure dev fallback; set a real one before deploying (warning logged at boot).
- Dev servers need `npm run dev` (API + web). `npm start` serves the built app and API together.

---

## 8. About "bypassing limits" (honest answer)

There is no legitimate way to bypass a provider's rate limits or a subscription cap — trying to would break terms of service. What actually helps, already in place:

- **Multi-provider auto-fallback** (`auto` tries every configured key, then local generation).
- **Free rotation helper**: `C:\Users\Yash\.agent-config\rotation\free-rotation.ps1` — pools free providers, rotates on 429/401, cools down failing ones (`-Health`, `-Prompt "..."`).
- **Local fallback generator** so work never stops with zero network.

---

## 9. Ready-to-send application notes

**One paragraph — what I'd change about FloNeo** (also in the app's About section and `README.md`):

> FloNeo already wins on control after generation. The next unlock is a persistent design system: reusable components and tokens that carry across every page a user builds, so a change to "primary button" updates the whole project instead of one screen. Pair that with a visible version history and a diff of what the model changed on each run, and the canvas stops being a series of pages and starts feeling like a product.

**Short cover line for Internshala / email:**

> I built Canvas, a working full-stack demo of the describe → generate → edit → own loop: React 19 + TypeScript + Tailwind + Three.js front end, Express + Prisma backend with scrypt auth, version history, public publish links and four AI providers with a local fallback, plus 24 unit tests and a real-browser E2E run. Demo link: `<add link>`.

Do **not** submit or email automatically. Add the deployed link first, then send.

---

## 10. Security

- Keys and `AUTH_SECRET` live only in `.env` (gitignored) and are read server-side. Never commit or print them.
- Passwords: scrypt with a random salt; timing-safe comparison on verify.
- Sessions: HMAC-signed httpOnly, SameSite=Lax cookie; `Secure` added automatically on HTTPS.
- API errors are redacted before logging; published pages escape all user text.
- Every project route checks ownership (`userId`), so one account cannot read or change another's builds.
- No personal data is stored in the project. The app is an independent demo and says so in the footer; not affiliated with FloNeo.
