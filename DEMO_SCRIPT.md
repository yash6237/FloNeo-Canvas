# 2–3 minute demo script (record or present live)

Everything below is in `C:\Users\Yash\floneo-canvas`. Run `npm run dev` first.

## 0. Setup (10 sec)
- Open http://localhost:5173
- Scroll once to show the 3D hero, then back to top.

## 1. Describe + generate (35 sec)
- Prompt: **"A booking page for my pottery studio with classes and deposits"**
- Model selector: leave on **Auto**.
- Press **Generate**.
- While it runs, say: "Auto tries every configured provider, validates the JSON against a strict schema, and falls back to a local generator if all keys are rate-limited."
- On completion point at the badge: provider label + latency.

## 2. Edit on canvas (45 sec)
- Scroll to the studio.
- Double-click the hero heading → type a new one → press Enter.
- Click a card in the layers panel → change the eyebrow/heading in the Inspector.
- Click the accent swatches → switch to light mode → back to dark.
- Click **Add section → pricing** → then **Duplicate** on the new section.
- Press **Ctrl+Z** twice → **Ctrl+Shift+Z** once. Say: "History is in React state; no model call for local edits."
- Press **Ctrl+K** → show the command palette → Escape.

## 3. AI section rewrite (25 sec)
- Select the hero section, open Inspector → **Rewrite this section with AI**.
- Instruction: **"Make it warmer and more premium"**
- Press **Rewrite section** → show the new heading.
- Say: "One section, one model call, the rest of the canvas untouched."

## 4. Cloud, versions, publish (45 sec)
- Click **Sign in** → register with a throwaway email + password.
- Click **Publish** → **Save to cloud** → **Publish build**.
- Open the `/p/:slug` link in a new tab → show the public page is server-rendered, responsive and has no editor chrome.
- Back in the studio → open the **Versions** tab → show snapshots → restore one.
- Say: "Every save is a snapshot; restoring creates a new snapshot, so nothing is destroyed."

## 5. Own it (20 sec)
- Click **Share** → show the `#build=` URL in the address bar.
- Click **Export** → open the downloaded `.html` → it works with no server.
- Finish with the one paragraph: **persistent design system + version diff** (see `HANDOFF.md §9`).

## Talking points if asked
- Stack: React 19 + TypeScript + Tailwind + Three.js; Express 5 REST + Prisma 6; SQLite locally, Postgres schema/compose included.
- Auth: scrypt hashing, HMAC-signed httpOnly cookie, per-user ownership checks.
- Quality gates: 24 unit tests, 17-check real-browser smoke, GitHub Actions CI, Docker.
- Honest gap: Vite instead of Next.js; public deploy link not created yet (needs owner approval).
