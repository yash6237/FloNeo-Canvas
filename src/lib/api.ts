import type { GenerateResponse, HealthResponse, Schema } from '../types'

async function fetchJson<T>(path: string, options: RequestInit = {}, timeoutMs = 60_000): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(path, { ...options, signal: controller.signal })
    if (!res.ok) {
      let message = 'Request failed'
      try {
        const data = await res.json()
        message = data.error || message
      } catch {
        /* ignore */
      }
      throw new Error(message)
    }
    return (await res.json()) as T
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('The request took too long. Try again.')
    }
    throw err
  } finally {
    clearTimeout(timer)
  }
}

export async function getHealth(): Promise<HealthResponse | null> {
  try {
    return await fetchJson<HealthResponse>('/api/health', {}, 10_000)
  } catch {
    return null
  }
}

export async function generate(schemaPrompt: string, model: string): Promise<GenerateResponse> {
  return fetchJson<GenerateResponse>(
    '/api/generate',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: schemaPrompt, model }),
    },
    75_000,
  )
}

export function blankSchema(title = 'Untitled build'): Schema {
  return {
    title,
    tagline: 'Describe an idea to generate a starting interface.',
    theme: { accent: '#ffb224', mode: 'dark' },
    sections: [
      {
        id: 's0',
        type: 'hero',
        eyebrow: 'Draft',
        heading: title,
        subheading: 'Click any element on the canvas to edit it directly.',
        cta: { label: 'Get started' },
      },
      {
        id: 's1',
        type: 'features',
        heading: 'Add sections as you go',
        items: [
          { id: 'i0', title: 'Describe', text: 'Write the change in words, or edit on the canvas.' },
          { id: 'i1', title: 'Generate', text: 'A structured starting interface appears in seconds.' },
          { id: 'i2', title: 'Own it', text: 'Export a clean, portable page when you are happy.' },
        ],
      },
    ],
  }
}
