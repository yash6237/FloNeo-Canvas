export type SectionType =
  | 'hero'
  | 'features'
  | 'stats'
  | 'pricing'
  | 'testimonial'
  | 'faq'
  | 'form'
  | 'gallery'
  | 'cta'

export interface Item {
  id: string
  title: string
  text: string
}

export interface Section {
  id: string
  type: SectionType
  eyebrow?: string
  heading: string
  subheading?: string
  items?: Item[]
  cta?: { label: string }
}

export interface Schema {
  title: string
  tagline: string
  theme: { accent: string; mode: 'dark' | 'light' }
  sections: Section[]
}

export interface ProviderInfo {
  id: string
  label: string
  model: string
  configured: boolean
}

export interface HealthResponse {
  ok: boolean
  version?: string
  providers: ProviderInfo[]
  configured: boolean
  db?: boolean
  features?: Record<string, boolean>
  time: string
}

export interface GenerateError {
  provider: string
  message: string
}

export interface GenerateResponse {
  schema: Schema
  provider: string
  providerLabel: string
  model: string
  latencyMs: number
  fallback: boolean
  errors: GenerateError[]
}

export interface RefineResponse {
  section: Section
  provider: string
  providerLabel: string
  model: string
  latencyMs: number
  errors: GenerateError[]
}

export interface SavedBuild {
  id: string
  name: string
  schema: Schema
  provider: string
  createdAt: number
}

/* ---------- cloud (auth + projects + versions + publish) ---------- */

export interface CloudUser {
  id: string
  email: string
  name: string
  createdAt?: string
}

export interface CloudVersion {
  id: string
  label: string
  provider: string
  createdAt: string
}

export interface CloudPublish {
  slug: string
  views: number
  publishedAt: string
}

export interface CloudProject {
  id: string
  name: string
  idea: string
  schema: Schema
  provider: string
  createdAt: string
  updatedAt: string
  publish: CloudPublish | null
}

export type PanelTab = 'inspect' | 'versions'
export type StudioDevice = 'desktop' | 'tablet' | 'mobile'
