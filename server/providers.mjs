import 'dotenv/config'

const clean = (s = '') => String(s).replace(/```json/gi, '').replace(/```/g, '').trim()

/** Hide anything that looks like an API key before it reaches a log or the client. */
export function redact(text = '') {
  return String(text)
    .replace(/(sk|pk|hf|gsk|AIza)[-_A-Za-z0-9]{8,}/g, '$1•••')
    .replace(/(Bearer\s+)[A-Za-z0-9._-]{8,}/gi, '$1•••')
    .slice(0, 240)
}

/**
 * Pull the first JSON object out of a model reply. Handles code fences,
 * leading chatter and the trailing-comma mistake weaker models make.
 */
export function extractJson(text) {
  const t = clean(text)
  const start = t.indexOf('{')
  const end = t.lastIndexOf('}')
  if (start === -1 || end === -1 || end <= start) throw new Error('No JSON object in model reply')
  const raw = t.slice(start, end + 1)
  try {
    return JSON.parse(raw)
  } catch {
    // Second chance: strip trailing commas and unescape smart quotes.
    const repaired = raw
      .replace(/,\s*([}\]])/g, '$1')
      .replace(/[\u201c\u201d]/g, '"')
      .replace(/[\u2018\u2019]/g, "'")
    return JSON.parse(repaired)
  }
}

export const PROVIDERS = {
  groq: {
    label: 'Groq',
    keyEnv: 'GROQ_API_KEY',
    model: 'openai/gpt-oss-120b',
    kind: 'openai',
    base: 'https://api.groq.com/openai/v1',
  },
  gemini: {
    label: 'Gemini',
    keyEnv: 'GEMINI_API_KEY',
    model: 'gemini-3.5-flash-lite',
    kind: 'gemini',
  },
  openrouter: {
    label: 'OpenRouter',
    keyEnv: 'OPENROUTER_API_KEY',
    model: 'baidu/ernie-5.5-flash-preview:free',
    kind: 'openai',
    base: 'https://openrouter.ai/api/v1',
  },
  mistral: {
    label: 'Mistral',
    keyEnv: 'MISTRAL_API_KEY',
    model: 'mistral-small-2603',
    kind: 'openai',
    base: 'https://api.mistral.ai/v1',
  },
}

export function providerStatus() {
  return Object.entries(PROVIDERS).map(([id, p]) => ({
    id,
    label: p.label,
    model: p.model,
    configured: Boolean(process.env[p.keyEnv]),
  }))
}

async function withTimeout(promise, ms, label) {
  let t
  const timeout = new Promise((_, rej) => {
    t = setTimeout(() => rej(new Error(`${label} timed out after ${ms}ms`)), ms)
  })
  try {
    return await Promise.race([promise, timeout])
  } finally {
    clearTimeout(t)
  }
}

async function postChat(p, key, system, user, jsonMode) {
  return withTimeout(
    fetch(`${p.base}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: p.model,
        temperature: jsonMode ? 0.7 : 0.85,
        max_tokens: 2000,
        ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
      }),
    }),
    45000,
    p.label,
  )
}

async function callOpenAICompatible(p, system, user) {
  const key = process.env[p.keyEnv]
  if (!key) throw new Error(`${p.label}: key not configured`)

  let res = await postChat(p, key, system, user, true)
  if (!res.ok) {
    const body = await res.text().catch(() => '')
    // Some models reject strict JSON mode — retry once with plain completion.
    if (res.status === 400) {
      res = await postChat(
        p,
        key,
        system,
        user + '\n\nReturn ONLY a valid JSON object. No markdown, no commentary.',
        false,
      )
      if (!res.ok) {
        const body2 = await res.text().catch(() => '')
        throw new Error(`${p.label} ${res.status}: ${body2.slice(0, 200)}`)
      }
    } else {
      throw new Error(`${p.label} ${res.status}: ${body.slice(0, 200)}`)
    }
  }
  const data = await res.json()
  const text = data?.choices?.[0]?.message?.content
  if (!text) throw new Error(`${p.label}: empty response`)
  return extractJson(text)
}

async function callGemini(p, system, user) {
  const key = process.env[p.keyEnv]
  if (!key) throw new Error(`${p.label}: key not configured`)
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${p.model}:generateContent?key=${key}`
  const res = await withTimeout(
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: user }] }],
        generationConfig: {
          temperature: 0.8,
          maxOutputTokens: 2048,
          responseMimeType: 'application/json',
        },
      }),
    }),
    45000,
    p.label,
  )
  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new Error(`${p.label} ${res.status}: ${body.slice(0, 200)}`)
  }
  const data = await res.json()
  const parts = data?.candidates?.[0]?.content?.parts || []
  const text = parts.map((x) => x.text || '').join('')
  if (!text) throw new Error(`${p.label}: empty response`)
  return extractJson(text)
}

export async function callProvider(id, system, user) {
  const p = PROVIDERS[id]
  if (!p) throw new Error(`Unknown provider: ${id}`)
  if (p.kind === 'gemini') return callGemini(p, system, user)
  return callOpenAICompatible(p, system, user)
}
