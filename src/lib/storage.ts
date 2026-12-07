import type { SavedBuild, Schema } from '../types'

const KEY = 'canvas.builds.v1'
const DRAFT = 'canvas.draft.v1'
const LAST_PROJECT = 'canvas.last-project.v1'

export function loadBuilds(): SavedBuild[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function persist(list: SavedBuild[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 24)))
  } catch {
    /* storage full — ignore */
  }
}

export function saveBuild(schema: Schema, provider: string): SavedBuild[] {
  const list = loadBuilds()
  const build: SavedBuild = {
    id: `b_${Date.now().toString(36)}`,
    name: schema.title,
    schema,
    provider,
    createdAt: Date.now(),
  }
  const next = [build, ...list]
  persist(next)
  return next
}

export function updateBuild(id: string, schema: Schema): SavedBuild[] {
  const next = loadBuilds().map((b) => (b.id === id ? { ...b, schema, name: schema.title } : b))
  persist(next)
  return next
}

export function deleteBuild(id: string): SavedBuild[] {
  const next = loadBuilds().filter((b) => b.id !== id)
  persist(next)
  return next
}

/* ---------------- autosaved working draft ---------------- */

export function saveDraft(schema: Schema, provider: string) {
  try {
    localStorage.setItem(DRAFT, JSON.stringify({ schema, provider, at: Date.now() }))
  } catch {
    /* ignore */
  }
}

export function loadDraft(): { schema: Schema; provider: string; at: number } | null {
  try {
    const raw = localStorage.getItem(DRAFT)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed?.schema?.sections) return null
    return parsed
  } catch {
    return null
  }
}

export function clearDraft() {
  try {
    localStorage.removeItem(DRAFT)
  } catch {
    /* ignore */
  }
}

export function rememberProject(id: string | null) {
  try {
    if (id) localStorage.setItem(LAST_PROJECT, id)
    else localStorage.removeItem(LAST_PROJECT)
  } catch {
    /* ignore */
  }
}

export function lastProjectId(): string | null {
  try {
    return localStorage.getItem(LAST_PROJECT)
  } catch {
    return null
  }
}
