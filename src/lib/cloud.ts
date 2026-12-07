import type {
  CloudProject,
  CloudUser,
  CloudVersion,
  RefineResponse,
  Schema,
} from '../types'

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 60_000)
  try {
    const res = await fetch(path, {
      credentials: 'include',
      headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
      ...options,
      signal: controller.signal,
    })
    let data: unknown = null
    try {
      data = await res.json()
    } catch {
      /* empty body */
    }
    if (!res.ok) {
      const message =
        (data as { error?: string } | null)?.error || `Request failed (${res.status})`
      throw new Error(message)
    }
    return data as T
  } finally {
    clearTimeout(timer)
  }
}

export const cloud = {
  me: () => request<{ user: CloudUser | null }>('/api/auth/me'),

  register: (input: { name: string; email: string; password: string }) =>
    request<{ user: CloudUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  login: (input: { email: string; password: string }) =>
    request<{ user: CloudUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),

  list: () => request<{ projects: CloudProject[] }>('/api/projects'),

  create: (input: { name: string; idea: string; schema: Schema; provider: string }) =>
    request<{ project: CloudProject }>('/api/projects', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  get: (id: string) =>
    request<{ project: CloudProject; versions: CloudVersion[] }>(`/api/projects/${id}`),

  update: (
    id: string,
    input: { name?: string; schema?: Schema; provider?: string; label?: string },
  ) =>
    request<{ project: CloudProject }>(`/api/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    }),

  remove: (id: string) =>
    request<{ ok: boolean }>(`/api/projects/${id}`, { method: 'DELETE' }),

  restore: (id: string, versionId: string) =>
    request<{ project: CloudProject }>(`/api/projects/${id}/restore`, {
      method: 'POST',
      body: JSON.stringify({ versionId }),
    }),

  publish: (id: string) =>
    request<{ slug: string; url: string; publishedAt: string }>(`/api/projects/${id}/publish`, {
      method: 'POST',
      body: JSON.stringify({}),
    }),
}

export async function refineSection(input: {
  idea: string
  section: unknown
  instruction: string
  model: string
}): Promise<RefineResponse> {
  return request<RefineResponse>('/api/refine', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}
