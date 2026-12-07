# Mitti Studio — live on FloNeo

Built with FloNeo's NEO website builder on the account `yr539207@gmail.com`
(workspace `yr539207's workspace`, plan: Free) and published.

## Live links

| What | URL |
|---|---|
| Primary (subdomain) | https://mitti-studio.floneo.app |
| FloNeo hosting path | https://floneo.app/published/mitti-studio |
| Editor (canvas) | https://floneo.app/canvas?appId=722 |
| App id | 722 |
| Publication id | 228 (status LIVE, version 1.0.0) |

## What was generated

- Type: landing page, 8 sections, palette picked from NEO's palette set ("Laterite Studio" in the review step)
- Sections: Hero · Marquee (disciplines) · This week at the studio · Classes (6) · How it works · The studio (instructors, hours, address) · FAQ (5) · Book a seat (validated form + "Seat held" confirmation with code `MS-…`)
- Copy is real: prices ₹1,450–₹7,800, Kothrud/Pune address, phone `+91 98220 41107`, `hello@mitti.studio`
- Source brief: `FLONEO_SITE_PROMPT.md`

## Verified on the live URL

- 200 on both links, desktop 1440 and mobile 375, no horizontal overflow
- No console or network errors on load
- Booking form: filling name / email / phone / class / date / seats and pressing "Hold my seat" renders the confirmation panel with a booking code
- All body copy, nav anchors and footer details render

## Known gaps (FloNeo canvas limits / remaining credits)

1. Page `<title>` is still **"Untitled App"** — it comes from the canvas name, not the app name (the app
   itself is already renamed to "Mitti Studio"). Checked 2026-12-06: `PATCH /api/apps/722` works, but the
   canvas name is not writable through the public API (`PATCH /api/canvas/722` → 404), so it has to be
   renamed in the editor's Pages panel **and then republished**. The canvas is currently empty (0
   elements), so republishing would replace the live page with a blank one — **do not republish**.
   Workaround for the LinkedIn post: paste the link, then remove the preview card (LinkedIn lets you
   delete the preview), or accept the generic preview; `og:description` and the cover image are correct.
2. Two instructor portrait images (Meera Kulkarni, Aditya Rane) render as empty placeholders — NEO generated alt text but no source for those two. The hero and studio photos load fine.
3. Headings are canvas elements rendered as generic blocks, so there is no real `<h1>`/`<h2>` in the DOM (SEO/screen-reader limitation of the builder).
4. No backend: the booking form is a front-end simulation. Real availability, seat holds and deposits live in the Next.js app in `C:\Users\Yash\clay-studio`.
5. Credits: 40 → **7 left** (the build itself charged 33). That leaves room for one or two small NEO edits (1–4 credits each); a second full build is not affordable on the free plan.

## How this maps to the FloNeo internship task

- "Build something real on FloNeo" → this published site (plus the full Next.js build for the engineering proof)
- Publish → done, public URL above
- LinkedIn post tagging FloNeo Technologies → draft lives in `LINKEDIN_POST.md`, needs Yash's own account
- Email reply with the link → use the published URL above
