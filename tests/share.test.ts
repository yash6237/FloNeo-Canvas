import { describe, it, expect } from 'vitest'
import { encodeSchema, decodeSchema } from '../src/lib/share'
import { DEMO_SCHEMA } from '../src/lib/demo'

describe('share link codec', () => {
  it('round-trips a schema', () => {
    const encoded = encodeSchema(DEMO_SCHEMA)
    expect(encoded).toMatch(/^[A-Za-z0-9_-]+$/)
    expect(decodeSchema(encoded)).toEqual(DEMO_SCHEMA)
  })

  it('handles unicode copy', () => {
    const schema = {
      ...DEMO_SCHEMA,
      title: 'कैनवास — ³D studio',
      tagline: 'Café ☕ build',
    }
    expect(decodeSchema(encodeSchema(schema))?.title).toBe(schema.title)
  })

  it('rejects malformed input instead of throwing', () => {
    expect(decodeSchema('not-base64!!')).toBeNull()
    expect(decodeSchema('')).toBeNull()
    expect(decodeSchema(btoa('{}'))).toBeNull()
  })
})
