import { describe, it, expect } from 'vitest'
import { renderPage } from '../server/render.mjs'
import { normalizeSchema } from '../server/schema.mjs'

const schema = normalizeSchema(
  {
    title: 'ClayBook',
    tagline: 'Book pottery classes',
    theme: { accent: '#ffb224', mode: 'dark' },
    sections: [
      { type: 'hero', heading: 'Throw something beautiful', cta: { label: 'Book now' } },
      { type: 'features', heading: 'Why us', items: [{ title: 'Small groups', text: 'Six wheels' }] },
      { type: 'faq', heading: 'Questions', items: [{ title: 'Refunds?', text: 'Yes, 24h' }] },
    ],
  },
  'pottery studio',
)

describe('renderPage', () => {
  it('produces a complete standalone document', () => {
    const html = renderPage(schema, { slug: 'claybook', origin: 'http://localhost:3001' })
    expect(html.startsWith('<!doctype html>')).toBe(true)
    expect(html).toContain('ClayBook')
    expect(html).toContain("background:#0a0a0c")
    expect(html).toContain('http://localhost:3001/p/claybook')
    expect(html).toContain('</html>')
  })

  it('uses the theme accent', () => {
    const html = renderPage(schema)
    expect(html).toContain('#ffb224')
  })

  it('escapes user text instead of injecting html', () => {
    const evil = {
      ...schema,
      sections: [{ id: 's0', type: 'hero', heading: '<script>alert(1)</script>' }],
    }
    const html = renderPage(evil)
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
    expect(html).not.toContain('<script>alert(1)</script>')
  })

  it('falls back to safe values for junk input', () => {
    const html = renderPage({ title: '', sections: 'nope', theme: { accent: 'red' } })
    expect(html).toContain('Untitled build')
    expect(html).toContain('#ffb224')
    expect(html).toContain('</html>')
  })
})
