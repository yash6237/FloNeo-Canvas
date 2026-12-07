const esc = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

function items(section, cls = 'cards') {
  if (!section.items?.length) return ''
  return `<div class="${cls}">${section.items
    .map(
      (i, n) =>
        `<article class="card"><span class="num">${String(n + 1).padStart(2, '0')}</span><h3>${esc(
          i.title,
        )}</h3>${i.text ? `<p>${esc(i.text)}</p>` : ''}</article>`,
    )
    .join('')}</div>`
}

function sectionHtml(s, accent, index) {
  const eyebrow = s.eyebrow ? `<p class="eyebrow">${esc(s.eyebrow)}</p>` : ''
  const sub = s.subheading ? `<p class="sub">${esc(s.subheading)}</p>` : ''
  const cta = s.cta ? `<a class="btn" href="#contact">${esc(s.cta.label)}</a>` : ''

  switch (s.type) {
    case 'hero':
      return `<header class="hero" id="top"><div class="wrap">
        <span class="badge">${esc(s.eyebrow || 'Just launched')}</span>
        <h1>${esc(s.heading)}</h1>${sub}
        <div class="row">${cta}${s.items?.length ? '' : '<a class="btn ghost" href="#features">See how it works</a>'}</div>
        <div class="hero-glow" aria-hidden="true"></div>
      </div></header>`

    case 'stats':
      return `<section class="band" id="stats"><div class="wrap">
        <h2>${esc(s.heading)}</h2>${sub}
        <div class="stats">${(s.items || [])
          .map(
            (i) =>
              `<div class="stat"><strong>${esc(i.title)}</strong><span>${esc(i.text)}</span></div>`,
          )
          .join('')}</div>
      </div></section>`

    case 'pricing':
      return `<section class="band" id="pricing"><div class="wrap">
        ${eyebrow}<h2>${esc(s.heading)}</h2>${sub}
        <div class="pricing">${(s.items || [])
          .map(
            (i, n) =>
              `<div class="plane${n === 1 ? ' featured' : ''}"><h3>${esc(i.title)}</h3><p>${esc(
                i.text,
              )}</p><a class="btn ${n === 1 ? '' : 'ghost'}" href="#contact">Choose plan</a></div>`,
          )
          .join('')}</div>
      </div></section>`

    case 'testimonial':
      return `<section class="band" id="testimonials"><div class="wrap">
        ${eyebrow}<h2>${esc(s.heading)}</h2>
        <div class="quotes">${(s.items || [])
          .map(
            (i) =>
              `<figure><blockquote>“${esc(i.text)}”</blockquote><figcaption>${esc(i.title)}</figcaption></figure>`,
          )
          .join('')}</div>
      </div></section>`

    case 'faq':
      return `<section class="band" id="faq"><div class="wrap narrow">
        ${eyebrow}<h2>${esc(s.heading)}</h2>
        <div class="faq">${(s.items || [])
          .map(
            (i) =>
              `<details${index === -1 ? '' : ''}><summary>${esc(i.title)}</summary><p>${esc(
                i.text,
              )}</p></details>`,
          )
          .join('')}</div>
      </div></section>`

    case 'gallery':
      return `<section class="band" id="work"><div class="wrap">
        ${eyebrow}<h2>${esc(s.heading)}</h2>${sub}
        <div class="gallery">${(s.items || [])
          .map(
            (i, n) =>
              `<figure class="shot" style="--h:${(n * 37) % 60 + 140}px"><div class="thumb"></div><figcaption><strong>${esc(
                i.title,
              )}</strong><span>${esc(i.text)}</span></figcaption></figure>`,
          )
          .join('')}</div>
      </div></section>`

    case 'form':
      return `<section class="band" id="contact"><div class="wrap narrow center">
        ${eyebrow}<h2>${esc(s.heading)}</h2>${sub}
        <form onsubmit="event.preventDefault();this.innerHTML='<p class=ok>Thanks — we will be in touch.</p>'">
          <div class="two"><input required placeholder="Your name" aria-label="Your name"/><input required type="email" placeholder="Email address" aria-label="Email address"/></div>
          <textarea placeholder="What do you need?" aria-label="Message"></textarea>
          <button class="btn" type="submit">${esc(s.cta?.label || 'Send')}</button>
        </form>
      </div></section>`

    case 'cta':
      return `<section class="band cta" id="contact"><div class="wrap narrow">
        ${eyebrow}<h2>${esc(s.heading)}</h2>${sub}<div class="row">${cta}</div>
      </div></section>`

    default:
      return `<section class="band" id="features"><div class="wrap">
        ${eyebrow}<h2>${esc(s.heading)}</h2>${sub}${items(s)}
      </div></section>`
  }
}

/**
 * Render a stored schema into a complete, self-contained HTML page.
 * Used for published builds (`/p/:slug`) and for the export endpoint.
 */
export function renderPage(schema, { slug = '', origin = '' } = {}) {
  const s = schema && typeof schema === 'object' ? schema : {}
  const dark = s.theme?.mode !== 'light'
  const accent = /^#[0-9a-fA-F]{6}$/.test(s.theme?.accent || '') ? s.theme.accent : '#ffb224'
  const title = s.title || 'Untitled build'
  const tagline = s.tagline || ''
  const sections = Array.isArray(s.sections) ? s.sections : []

  const bg = dark ? '#0a0a0c' : '#f8f6f1'
  const fg = dark ? '#f6f4ef' : '#121212'
  const muted = dark ? '#a1a1aa' : '#5b5b5b'
  const card = dark ? 'rgba(255,255,255,0.035)' : '#ffffff'
  const border = dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${esc(title)}${tagline ? ` — ${esc(tagline)}` : ''}</title>
<meta name="description" content="${esc(tagline)}"/>
<meta property="og:title" content="${esc(title)}"/>
<meta property="og:description" content="${esc(tagline)}"/>
<meta property="og:type" content="website"/>
<meta name="theme-color" content="${accent}"/>
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='14' fill='${accent}'/><rect x='16' y='16' width='32' height='32' rx='6' fill='#0a0a0c'/></svg>`,
  )}"/>
<style>
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:${bg};color:${fg};font-family:Inter,system-ui,-apple-system,Segoe UI,sans-serif;line-height:1.6;-webkit-font-smoothing:antialiased}
a{color:inherit}
.wrap{max-width:1080px;margin:0 auto;padding:0 24px}
.narrow{max-width:660px}
.center{text-align:center}
nav.top{position:sticky;top:0;z-index:20;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 24px;background:${dark ? 'rgba(10,10,12,.72)' : 'rgba(248,246,241,.8)'};backdrop-filter:blur(14px);border-bottom:1px solid ${border}}
nav.top .brand{font-weight:700;letter-spacing:-.02em}
nav.top a.link{color:${muted};text-decoration:none;font-size:14px;margin-left:18px}
nav.top a.link:hover{color:${fg}}
.hero{position:relative;overflow:hidden;padding:110px 0 90px;border-bottom:1px solid ${border}}
.hero-glow{position:absolute;inset:auto -20% -40% auto;width:620px;height:620px;border-radius:999px;background:radial-gradient(circle,${accent}33,transparent 62%);filter:blur(40px);pointer-events:none}
.badge{display:inline-block;border:1px solid ${accent}55;color:${accent};background:${accent}14;border-radius:999px;padding:5px 12px;font-size:11px;letter-spacing:.14em;text-transform:uppercase;font-weight:600}
h1{font-size:clamp(2.6rem,6.4vw,4.8rem);line-height:1.0;letter-spacing:-.035em;margin:.32em 0;max-width:16ch}
h2{font-size:clamp(1.7rem,3.4vw,2.6rem);line-height:1.1;letter-spacing:-.025em;margin:0 0 .35em}
h3{font-size:1.05rem;margin:0 0 .35em;letter-spacing:-.01em}
p{color:${muted};margin:0 0 1em}
.sub{font-size:1.14rem;max-width:52ch}
.eyebrow{color:${accent};text-transform:uppercase;letter-spacing:.18em;font-size:.72rem;font-weight:700;margin-bottom:.7em}
.band{padding:76px 0;border-bottom:1px solid ${border}}
.row{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}
.btn{display:inline-flex;align-items:center;gap:8px;background:${accent};color:#111;font-weight:650;text-decoration:none;padding:12px 22px;border-radius:10px;border:0;cursor:pointer;font-size:.95rem;transition:filter .15s,transform .15s}
.btn:hover{filter:brightness(1.08);transform:translateY(-1px)}
.btn.ghost{background:transparent;color:${fg};border:1px solid ${border}}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin-top:30px}
.card{background:${card};border:1px solid ${border};border-radius:14px;padding:22px;transition:transform .18s,border-color .18s}
.card:hover{transform:translateY(-3px);border-color:${accent}66}
.card p{font-size:.92rem;margin:0}
.card .num{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;color:${accent};display:block;margin-bottom:10px}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:20px;margin-top:30px}
.stat strong{display:block;font-size:2.3rem;letter-spacing:-.03em;color:${accent};line-height:1.1}
.stat span{font-size:.86rem;color:${muted}}
.pricing{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin-top:30px}
.plane{background:${card};border:1px solid ${border};border-radius:14px;padding:24px}
.plane.featured{background:${accent};border-color:${accent};color:#111}
.plane.featured p{color:rgba(0,0,0,.68)}
.plane .btn{margin-top:14px}
.quotes{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin-top:30px}
.quotes figure{margin:0;background:${card};border:1px solid ${border};border-radius:14px;padding:22px}
.quotes blockquote{margin:0;font-size:1.02rem;color:${fg}}
.quotes figcaption{margin-top:12px;font-size:.78rem;letter-spacing:.1em;text-transform:uppercase;color:${muted}}
.faq{margin-top:26px;border-top:1px solid ${border}}
.faq details{border-bottom:1px solid ${border};padding:16px 0}
.faq summary{cursor:pointer;font-weight:600;list-style:none;display:flex;justify-content:space-between;gap:12px}
.faq summary::after{content:'+';color:${accent};font-weight:700}
.faq details[open] summary::after{content:'–'}
.faq p{margin:10px 0 0;font-size:.92rem}
.gallery{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin-top:30px}
.shot{margin:0;border:1px solid ${border};border-radius:14px;overflow:hidden;background:${card}}
.thumb{height:var(--h);background:linear-gradient(135deg,${accent}bb,${dark ? '#17171b' : '#e7e1d4'})}
.shot figcaption{display:flex;flex-direction:column;padding:14px 16px;font-size:.84rem;color:${muted}}
.shot strong{color:${fg};font-size:.92rem}
form{display:flex;flex-direction:column;gap:12px;margin-top:26px;text-align:left}
.two{display:grid;grid-template-columns:1fr 1fr;gap:12px}
input,textarea{background:${card};border:1px solid ${border};color:${fg};padding:13px 15px;border-radius:10px;font:inherit;outline:none;width:100%}
input:focus,textarea:focus{border-color:${accent};box-shadow:0 0 0 3px ${accent}22}
textarea{min-height:120px;resize:vertical}
.ok{color:${accent};font-weight:600}
.cta{text-align:center}
footer{padding:40px 0;color:${muted};font-size:.84rem;display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}
@media(max-width:640px){.hero{padding:80px 0 64px}.two{grid-template-columns:1fr}nav.top .links{display:none}}
</style>
</head>
<body>
<nav class="top">
  <span class="brand">${esc(title)}</span>
  <span class="links">
    ${sections
      .slice(1, 4)
      .map((x) => `<a class="link" href="#${esc(x.type)}">${esc(String(x.heading).split(' ').slice(0, 3).join(' '))}</a>`)
      .join('')}
  </span>
  <a class="btn" href="#contact">${esc(sections.find((x) => x.cta)?.cta?.label || 'Get started')}</a>
</nav>
${sections.map((x, i) => sectionHtml(x, accent, i)).join('\n')}
<footer class="wrap">
  <span>${esc(title)}${tagline ? ` — ${esc(tagline)}` : ''}</span>
  <span>${slug ? `Published with Canvas${origin ? ` · ${esc(origin)}/p/${esc(slug)}` : ''}` : 'Built with Canvas'}</span>
</footer>
</body>
</html>`
}
