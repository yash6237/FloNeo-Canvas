import { describe, it, expect } from 'vitest'
import { normalizeSchema, normalizeSection, SECTION_TYPES } from '../server/schema.mjs'
import { fallbackSchema } from '../server/fallback.mjs'

const raw = {
  title: 'ClayBook',
  tagline: 'Book pottery classes in minutes',
  theme: { accent: '#ffb224', mode: 'dark' },
  sections: [
    { type: 'hero', heading: 'Throw something beautiful', subheading: 'Weekly classes', cta: { label: 'Book a class' } },
    {
      type: 'features',
      heading: 'Why ClayBook',
      items: [{ title: 'Small groups', text: 'Six wheels, one teacher.' }],
    },
  ],
}

describe('normalizeSchema', () => {
  it('keeps valid input and assigns ordered unique ids', () => {
    const schema = normalizeSchema(raw, 'pottery studio')
    expect(schema.title).toBe('ClayBook')
    expect(schema.theme.accent).toBe('#ffb224')
    expect(schema.sections.length).toBeGreaterThanOrEqual(3)
    const ids = schema.sections.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids[0]).toBe('s0')
  })

  it('prepends a hero when the model forgets one', () => {
    const schema = normalizeSchema(
      { title: 'X', sections: [{ type: 'features', heading: 'Only features' }] },
      'something',
    )
    expect(schema.sections[0].type).toBe('hero')
  })

  it('appends a closing cta when missing', () => {
    const schema = normalizeSchema(
      { title: 'X', sections: [{ type: 'hero', heading: 'Hi' }] },
      'something',
    )
    expect(schema.sections.some((s) => s.type === 'cta')).toBe(true)
  })

  it('rejects entirely empty output', () => {
    expect(() => normalizeSchema({ title: 'X', sections: [] }, 'idea')).toThrow()
    expect(() => normalizeSchema(null, 'idea')).toThrow()
  })

  it('caps sections at eight', () => {
    const many = { title: 'Many', sections: Array.from({ length: 20 }, (_, i) => ({ type: 'features', heading: `F${i}` })) }
    expect(normalizeSchema(many, 'many').sections.length).toBeLessThanOrEqual(8)
  })

  it('never trusts an invalid accent', () => {
    const schema = normalizeSchema({ ...raw, theme: { accent: 'javascript:alert(1)', mode: 'light' } }, 'pottery')
    expect(schema.theme.accent).toMatch(/^#[0-9a-fA-F]{6}$/)
    expect(schema.theme.mode).toBe('light')
  })
})

describe('normalizeSection', () => {
  it('falls back to features for an unknown type', () => {
    expect(normalizeSection({ type: 'nonsense', heading: 'Hi' }).type).toBe('features')
  })

  it('only allows known section types', () => {
    const section = normalizeSection({ type: 'pricing', heading: 'Plans' })
    expect(SECTION_TYPES).toContain(section.type)
  })

  it('drops malformed items', () => {
    const section = normalizeSection({ type: 'faq', heading: 'Q', items: [{ title: 'A' }, null, 'x'] })
    expect(section.items.length).toBe(1)
  })
})

describe('local fallback generator', () => {
  it('always returns a usable schema', () => {
    for (const idea of ['yoga studio booking', 'a SaaS dashboard', 'zzzz unknown']) {
      const schema = fallbackSchema(idea)
      expect(schema.sections.length).toBeGreaterThanOrEqual(3)
      expect(schema.sections[0].type).toBe('hero')
      expect(schema.theme.accent).toMatch(/^#[0-9a-fA-F]{6}$/)
    }
  })
})

