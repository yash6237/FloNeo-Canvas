import type { Schema, Section } from '../types'

const esc = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

function sectionHtml(s: Section): string {
  const eyebrow = s.eyebrow ? `<p class="eyebrow">${esc(s.eyebrow)}</p>` : ''
  const sub = s.subheading ? `<p class="sub">${esc(s.subheading)}</p>` : ''
  const cta = s.cta ? `<a class="btn" href="#enquire">${esc(s.cta.label)}</a>` : ''
  const items = s.items?.length
    ? `<div class="grid">${s.items
        .map(
          (i) =>
            `<div class="card"><h3>${esc(i.title)}</h3>${i.text ? `<p>${esc(i.text)}</p>` : ''}</div>`,
        )
        .join('')}</div>`
    : ''

  switch (s.type) {
    case 'hero':
      return `<header class="hero"><div class="wrap">${eyebrow}<h1>${esc(s.heading)}</h1>${sub}<div class="row">${cta}</div></div></header>`
    case 'stats':
      return `<section class="band"><div class="wrap">${s.heading ? `<h2>${esc(s.heading)}</h2>` : ''}${items}</div></section>`
    case 'form':
      return `<section id="enquire" class="band"><div class="wrap narrow">${eyebrow}<h2>${esc(s.heading)}</h2>${sub}<form onsubmit="event.preventDefault();this.innerHTML='<p class=\\'ok\\'>Thanks — we will be in touch.</p>'"><input required placeholder="Your name" /><input required type="email" placeholder="Email address" /><textarea placeholder="What do you need?"></textarea><button class="btn" type="submit">${esc(s.cta?.label || 'Send')}</button></form></div></section>`
    case 'cta':
      return `<section class="band cta"><div class="wrap narrow"><h2>${esc(s.heading)}</h2>${sub}${cta}</div></section>`
    default:
      return `<section class="band"><div class="wrap">${eyebrow}<h2>${esc(s.heading)}</h2>${sub}${items}</div></section>`
  }
}

export function exportHtml(schema: Schema): string {
  const dark = schema.theme.mode === 'dark'
  const bg = dark ? '#0b0b0c' : '#f7f5f0'
  const fg = dark ? '#f4f2ec' : '#141414'
  const muted = dark ? '#a3a3a8' : '#5c5c5c'
  const card = dark ? 'rgba(255,255,255,0.04)' : '#ffffff'
  const border = dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${esc(schema.title)}</title>
<meta name="description" content="${esc(schema.tagline)}"/>
<style>
*{box-sizing:border-box}body{margin:0;background:${bg};color:${fg};font-family:Inter,system-ui,sans-serif;line-height:1.6}
.wrap{max-width:1080px;margin:0 auto;padding:0 24px}.narrow{max-width:620px}
.hero{padding:120px 0 90px;border-bottom:1px solid ${border}}
h1{font-size:clamp(2.4rem,6vw,4.5rem);line-height:1.02;letter-spacing:-.03em;margin:.2em 0}
h2{font-size:clamp(1.7rem,3.5vw,2.6rem);letter-spacing:-.02em;margin:0 0 .3em}
h3{margin:0 0 .3em;font-size:1.05rem}
p{color:${muted};margin:0 0 1em}.sub{font-size:1.15rem;max-width:44ch}
.eyebrow{color:${schema.theme.accent};text-transform:uppercase;letter-spacing:.16em;font-size:.72rem;font-weight:600}
.band{padding:72px 0;border-bottom:1px solid ${border}}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin-top:28px}
.card{background:${card};border:1px solid ${border};border-radius:14px;padding:22px}
.card p{font-size:.92rem;margin:0}
.row{display:flex;gap:12px;margin-top:26px;flex-wrap:wrap}
.btn{display:inline-block;background:${schema.theme.accent};color:#111;font-weight:600;text-decoration:none;padding:12px 22px;border-radius:10px;border:0;cursor:pointer;font-size:.95rem}
form{display:flex;flex-direction:column;gap:12px;margin-top:24px}
input,textarea{background:${card};border:1px solid ${border};color:${fg};padding:13px 15px;border-radius:10px;font:inherit}
textarea{min-height:110px;resize:vertical}
.ok{color:${schema.theme.accent};font-weight:600}
.cta{text-align:center}.cta h2{margin-bottom:.4em}
footer{padding:40px 0;color:${muted};font-size:.85rem}
@media(max-width:600px){.hero{padding:80px 0 60px}}
</style></head>
<body>
${schema.sections.map(sectionHtml).join('\n')}
<footer><div class="wrap">${esc(schema.title)} — ${esc(schema.tagline)}</div></footer>
</body></html>`
}

export function downloadHtml(schema: Schema) {
  const blob = new Blob([exportHtml(schema)], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${schema.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'build'}.html`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
