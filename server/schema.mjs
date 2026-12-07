export const SECTION_TYPES = [
  'hero',
  'features',
  'stats',
  'pricing',
  'testimonial',
  'faq',
  'form',
  'gallery',
  'cta',
]

export const SYSTEM_PROMPT = `You are an interface generator. Turn a one-line product idea into a structured landing-page spec as STRICT JSON. No prose, no markdown, JSON only.

Return exactly this shape:
{
  "title": "short product name, 1-3 words",
  "tagline": "one punchy sentence, max 12 words",
  "theme": { "accent": "#RRGGBB", "mode": "dark" },
  "sections": [
    {
      "type": "hero|features|stats|pricing|testimonial|faq|form|gallery|cta",
      "eyebrow": "optional short label",
      "heading": "section heading, max 8 words",
      "subheading": "optional supporting sentence, max 30 words",
      "items": [ { "title": "max 4 words", "text": "max 18 words" } ],
      "cta": { "label": "2-4 words" }
    }
  ]
}

Rules:
- 4 to 6 sections. Always start with a "hero" and end with either "form" or "cta".
- Use "features" (3-4 items), "stats" (3-4 items with numeric titles), "pricing" (3 plans), "faq" (3-4 Q&A as items), "gallery" (3-4 items), "testimonial" (2-3 quotes) only when they fit the idea.
- For "form" sections use heading + subheading + cta and no items.
- Write real, specific copy for the idea — never placeholder text like "lorem" or "your product".
- accent must be a vivid hex colour that suits the idea. mode is "dark" or "light".
- Keep every string short and concrete. Output JSON only.`

export function buildUserPrompt(idea) {
  return `Product idea: ${idea}\n\nGenerate the landing-page JSON now.`
}

const ACCENTS = ['#ffb224', '#ff5c35', '#8b7bff', '#35d0ba', '#ff4d8d', '#7cc4ff']

function asString(v, fallback = '') {
  if (typeof v === 'string') return v.trim().slice(0, 220)
  if (typeof v === 'number') return String(v)
  return fallback
}

function normItems(items) {
  if (!Array.isArray(items)) return undefined
  const out = items
    .map((it, i) => {
      if (!it || typeof it !== 'object') return null
      const title = asString(it.title ?? it.name ?? it.q ?? it.label)
      const text = asString(it.text ?? it.description ?? it.a ?? it.value ?? it.detail)
      if (!title && !text) return null
      return { id: `i${i}`, title: title || `Item ${i + 1}`, text }
    })
    .filter(Boolean)
    .slice(0, 6)
  return out.length ? out : undefined
}

/**
 * Normalise a single section. Exported so the "rewrite this section" endpoint
 * can reuse the exact same validation rules as full-page generation.
 */
export function normalizeSection(raw, index = 0) {
  if (!raw || typeof raw !== 'object') throw new Error('Invalid section')
  let type = asString(raw.type).toLowerCase()
  if (!SECTION_TYPES.includes(type)) type = 'features'
  const heading = asString(raw.heading) || asString(raw.title) || 'Section'
  return {
    id: `s${index}`,
    type,
    eyebrow: asString(raw.eyebrow) || undefined,
    heading,
    subheading: asString(raw.subheading) || undefined,
    items: normItems(raw.items),
    cta: raw.cta?.label ? { label: asString(raw.cta.label) } : undefined,
  }
}

export function normalizeSchema(raw, idea) {
  if (!raw || typeof raw !== 'object') throw new Error('Model returned no object')
  const title = asString(raw.title) || 'Untitled Build'
  const tagline = asString(raw.tagline) || asString(idea).slice(0, 90)
  let accent = asString(raw.theme?.accent, '')
  if (!/^#[0-9a-fA-F]{6}$/.test(accent)) {
    accent = ACCENTS[Math.abs(hash(idea || title)) % ACCENTS.length]
  }
  const mode = raw.theme?.mode === 'light' ? 'light' : 'dark'

  let sections = Array.isArray(raw.sections) ? raw.sections : []
  sections = sections
    .filter((s) => s && typeof s === 'object')
    .map((s, i) => {
      try {
        return normalizeSection(s, i)
      } catch {
        return null
      }
    })
    .filter(Boolean)
    // Leave room for the guaranteed hero and closing CTA (8 total).
    .slice(0, 6)

  if (!sections.length) throw new Error('Model returned no sections')
  if (sections[0].type !== 'hero') {
    sections.unshift({
      id: 's0',
      type: 'hero',
      heading: title,
      subheading: tagline,
      cta: { label: 'Get started' },
    })
  }
  if (!sections.some((s) => s.type === 'cta' || s.type === 'form')) {
    sections.push({ id: `s${sections.length}`, type: 'cta', heading: 'Start building today', cta: { label: 'Get started' } })
  }
  // Guarantee unique, ordered ids — the editor uses them as React keys.
  sections = sections.slice(0, 8).map((s, i) => ({ ...s, id: `s${i}` }))

  return { title, tagline, theme: { accent, mode }, sections }
}

export function hash(s) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h << 5) - h + s.charCodeAt(i)
  return h
}
