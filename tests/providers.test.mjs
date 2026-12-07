import { describe, it, expect } from 'vitest'
import { extractJson, redact } from '../server/providers.mjs'

describe('extractJson', () => {
  it('parses a plain object', () => {
    expect(extractJson('{"a":1}')).toEqual({ a: 1 })
  })

  it('ignores markdown fences and chatter', () => {
    const reply = 'Sure! Here you go:\n```json\n{ "title": "Hi" }\n```\nEnjoy.'
    expect(extractJson(reply)).toEqual({ title: 'Hi' })
  })

  it('repairs trailing commas', () => {
    expect(extractJson('{ "sections": [ { "type": "hero", }, ], }')).toEqual({
      sections: [{ type: 'hero' }],
    })
  })

  it('repairs smart quotes', () => {
    expect(extractJson('{ “title”: “Hi” }')).toEqual({ title: 'Hi' })
  })

  it('throws when there is no object', () => {
    expect(() => extractJson('no json here')).toThrow()
  })
})

describe('redact', () => {
  it('hides tokens that look like API keys', () => {
    const out = redact('failed with sk-abcdef1234567890 and Bearer abcdef1234567890')
    expect(out).not.toContain('sk-abcdef1234567890')
    expect(out).not.toContain('abcdef1234567890')
    expect(out).toContain('•••')
  })

  it('caps log length', () => {
    expect(redact('x'.repeat(500)).length).toBeLessThanOrEqual(240)
  })
})
