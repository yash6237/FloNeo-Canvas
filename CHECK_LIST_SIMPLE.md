# FloNeo Internship — "Kya Karna Tha" Simple Checklist

**Posting:** Full Stack Development Internship (WFH), FloNeo Technologies  
**Apply by:** 13 Dec 2026  
**Application me 2 cheezein maangi thi:** (1) ek link jo tumne banaya ho, (2) ek paragraph — FloNeo me kya badaloge.

**Legend:** ☑ = ho gaya · ◐ = partially / alternative se · ☐ = abhi baki

---

## 1. Internshala posting ne kya kaha (roz ka kaam)

| # | Kya maanga tha | Kya kiya | Status |
|---|---|---|---|
| 1 | React + Next.js + TypeScript + Tailwind se responsive, production-quality UI banana | React 19 + TS + Tailwind se poori UI bani, mobile se desktop tak responsive | ◐ Next.js nahi (Vite + Express use kiya) |
| 2 | Node.js + Express + Prisma + PostgreSQL se backend aur REST APIs | Express 5 REST API + Prisma models bane. SQLite local default, Postgres schema/compose ready | ☑ (Postgres ◐ — switch karne ka option hai) |
| 3 | AI-powered web platform pe naye features banana | "Describe → Generate → Edit → Own" app bana: prompt → design → edit → version → publish | ☑ |
| 4 | Authentication, authorization, third-party integrations | Login/signup (scrypt + secure cookie), har user ke apne projects, 4 AI providers | ☑ |
| 5 | Debug karna, performance/code quality sudharna | 24 tests + browser smoke 17/17, build pass, bugs fix kiye, errors hide/redact | ☑ |
| 6 | Code reviews, team ke saath kaam, deployments | CI workflow + Docker banaye (deploy abhi pending) | ◐ team review solo demo me nahi hota |

## 2. "Real-world projects" me kya maanga tha

| # | Kya maanga tha | Kya kiya | Status |
|---|---|---|---|
| 1 | Visual editor, project dashboard, generated app preview | Live editable canvas, layers panel, inspector, projects dashboard, device preview + 3D | ☑ |
| 2 | Users ke generated apps ko store + version + publish karne wale APIs/database | Save → version snapshot → restore → public `/p/:slug` link (view count ke saath) | ☑ |
| 3 | Auth, access control, third-party APIs | Har route pe ownership check, 401 guard verified, AI fallback chain | ☑ |
| 4 | Scale pe performance/reliability | Timeout, rate limit, body cap, fallback + local generator, code splitting | ☑ |

## 3. Skills list (posting me jo likhe the)

| Skill | Status |
|---|---|
| CSS / HTML | ☑ |
| JavaScript | ☑ |
| TypeScript | ☑ |
| React | ☑ |
| Next.js | ◐ (equivalent React/TS/Tailwind, SSR nahi) |
| Node.js / Express | ☑ |
| REST API | ☑ |
| PostgreSQL / Prisma | ☑ Prisma / ◐ Postgres (schema ready, default SQLite) |
| Tailwind CSS | ☑ |
| Git / GitHub | ◐ (project abhi git repo nahi — push pending) |

## 4. "Other requirements"

| Requirement | Status |
|---|---|
| Khud banaye hue working projects (tutorial code nahi) | ☑ |
| PostgreSQL / REST / auth / Git se comfortable | ☑ / ◐ Git push pending |
| **Good to have:** Docker | ☑ |
| **Good to have:** AWS | ☐ (deploy pending, permission chahiye) |
| **Good to have:** Redis | ☐ (in-memory rate limit hai, Redis drop-in) |
| **Good to have:** CI/CD | ☑ |
| **Good to have:** WebSockets | ☐ (is product me zarurat nahi) |
| **Good to have:** shadcn/ui | ◐ (apna hi Tailwind component system) |
| **Good to have:** AI API integrations | ☑ (4 providers + fallback) |
| Ek feature ko UI se backend tak khud chalana | ☑ |

## 5. FloNeo ke shortlisting EMAIL ne kya maanga (asli source-of-truth)

> Internshala posting me ye nahi tha — ye FloNeo ke email me tha (2026-12-04). Isliye ye hi final checklist hai.

| # | Kya maanga tha (email) | Status |
|---|---|---|
| 1 | `www.floneo.co/waitlist` pe **same email** (Internshala wala) se join karo | ☑ Done — YASH RAUT waitlisted (ref `YAS39D5KJ`), invite next batch |
| 2 | Access milne ke baad **FloNeo pe** ek chhota par real app banao (booking system / internal tool / business site) | ☑ **Mitti Studio** bana (pottery studio booking site, NEO builder se) |
| 3 | Use **publish** karo | ☑ Published — https://mitti-studio.floneo.app |
| 4 | **LinkedIn pe post** karo, **FloNeo Technologies** ko tag karke | ☑ Published 2026-12-06 — https://www.linkedin.com/feed/update/urn:li:share:7535265983976984576/ (company mention → `/company/floneo-tech/`) |
| 5 | **Link email me share** karo (reply) | ☑ Sent 2026-12-06 to `admin@floneo.co` — 2 mails: intro (2:16 PM) + LinkedIn post link (2:28 PM) |

**Bonus (optional, email ne nahi maanga):** hamara khud ka **Canvas** demo — 🟢 live (temporary): https://phoenix-likelihood-contest-electoral.trycloudflare.com

## 6. Verification (Canvas build — bonus)

| Check | Result |
|---|---|
| `npm run verify` (tests + build + API smoke) | ☑ exit 0 |
| `npm test` | ☑ 24/24 |
| `npm run smoke` (real browser) | ☑ 17/17 |
| Backend flow (register → save → version → publish → restore → refine → 401) | ☑ |

---

## Ab kya baki hai (FloNeo email ke hisaab se)

1. ☑ **Waitlist form bhara** — YASH RAUT, invite next batch me.
2. ☑ **FloNeo pe real app bana** — Mitti Studio, pottery studio booking site.
3. ☑ **Publish kiya** — https://mitti-studio.floneo.app
4. ☑ **LinkedIn post** — FloNeo Technologies tag ke saath live: https://www.linkedin.com/feed/update/urn:li:share:7535265983976984576/
5. ☑ **Email** — `admin@floneo.co` ko intro + post-link follow-up bhej diya (2026-12-06, 2:16 PM & 2:28 PM).

**Bonus:** Canvas demo 🟢 live (temporary tunnel): https://phoenix-likelihood-contest-electoral.trycloudflare.com
**Optional:** GitHub push, demo video.

> Note: Dono "good to have" (AWS, Redis, WebSocket) optional hain — inke bina bhi application valid hai.
> Next.js aur Postgres "alternative se covered" hain, bilkul missing nahi.
