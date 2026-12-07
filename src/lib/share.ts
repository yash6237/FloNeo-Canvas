import type { Schema } from '../types'

/**
 * Encode a schema into a URL-safe string so a build can be shared with a link
 * without needing an account. This is intentionally dependency-free.
 */
export function encodeSchema(schema: Schema): string {
  const json = JSON.stringify({ v: 1, s: schema })
  const bytes = new TextEncoder().encode(json)
  let binary = ''
  bytes.forEach((b) => {
    binary += String.fromCharCode(b)
  })
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function decodeSchema(value: string): Schema | null {
  try {
    const padded = value.replace(/-/g, '+').replace(/_/g, '/')
    const pad = padded.length % 4 ? '='.repeat(4 - (padded.length % 4)) : ''
    const binary = atob(padded + pad)
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0))
    const parsed = JSON.parse(new TextDecoder().decode(bytes))
    const schema = parsed?.s ?? parsed
    if (!schema || !Array.isArray(schema.sections)) return null
    if (!schema.theme || typeof schema.theme.accent !== 'string') return null
    return schema as Schema
  } catch {
    return null
  }
}

export function shareUrl(schema: Schema): string {
  const url = new URL(window.location.href)
  url.hash = `build=${encodeSchema(schema)}`
  return url.toString()
}

export function schemaFromLocation(): Schema | null {
  const hash = window.location.hash.replace(/^#/, '')
  if (!hash) return null
  const params = new URLSearchParams(hash)
  const value = params.get('build')
  return value ? decodeSchema(value) : null
}
