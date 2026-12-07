import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import fs from 'node:fs'
import { PROVIDERS, providerStatus, callProvider, redact } from './providers.mjs'
import { SYSTEM_PROMPT, buildUserPrompt, normalizeSchema, normalizeSection } from './schema.mjs'
import { fallbackSchema } from './fallback.mjs'
import { prisma, parseSchema, stringifySchema, projectDTO } from './db.mjs'
import {
  hashPassword,
  verifyPassword,
  setSession,
  clearSession,
  currentUser,
  requireAuth,
} from './auth.mjs'
import { renderPage } from './render.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 3001
const isProd = process.env.NODE_ENV === 'production'

app.set('trust proxy', 1)
app.use(cors({ origin: true, credentials: true }))
app.use(express.json({ limit: '512kb' }))

/* ------------------------------------------------------------------ */
/* Rate limiting (keeps free tiers usable and the API honest)          */
/* ------------------------------------------------------------------ */

const buckets = new Map()
function rateLimit(req, res, next) {
  const ip = req.ip || 'local'
  const now = Date.now()
  const windowMs = 10 * 60 * 1000
  const limit = 40
  const hits = (buckets.get(ip) || []).filter((t) => now - t < windowMs)
  if (hits.length >= limit) {
    return res.status(429).json({ error: 'Too many requests — try again in a few minutes.' })
  }
  hits.push(now)
  buckets.set(ip, hits)
  next()
}

/* ------------------------------------------------------------------ */
/* Provider chain                                                      */
/* ------------------------------------------------------------------ */

function providerOrder(requested) {
  const configured = providerStatus().filter((p) => p.configured).map((p) => p.id)
  const order = []
  const id = String(requested || 'auto').toLowerCase()
  if (id !== 'auto' && PROVIDERS[id] && process.env[PROVIDERS[id].keyEnv]) order.push(id)
  for (const p of configured) if (!order.includes(p)) order.push(p)
  return order
}

async function runChain({ system, user, requested, normalize }) {
  const errors = []
  for (const id of providerOrder(requested)) {
    const started = Date.now()
    try {
      const raw = await callProvider(id, system, user)
      return {
        value: normalize(raw),
        provider: id,
        providerLabel: PROVIDERS[id].label,
        model: PROVIDERS[id].model,
        latencyMs: Date.now() - started,
        errors,
      }
    } catch (err) {
      errors.push({ provider: id, message: redact(err?.message || err) })
    }
  }
  return { value: null, errors }
}

/* ------------------------------------------------------------------ */
/* Health                                                              */
/* ------------------------------------------------------------------ */

app.get('/api/health', async (_req, res) => {
  const providers = providerStatus()
  let db = false
  try {
    await prisma.$queryRaw`SELECT 1`
    db = true
  } catch {
    db = false
  }
  res.json({
    ok: true,
    service: 'canvas-api',
    version: '2.0.0',
    providers,
    configured: providers.some((p) => p.configured),
    db,
    features: {
      auth: true,
      projects: true,
      versions: true,
      publish: true,
      refine: true,
    },
    time: new Date().toISOString(),
  })
})

/* ------------------------------------------------------------------ */
/* Generation                                                          */
/* ------------------------------------------------------------------ */

app.post('/api/generate', rateLimit, async (req, res) => {
  const idea = String(req.body?.prompt || '').trim()
  const requested = String(req.body?.model || 'auto')
  if (idea.length < 3) return res.status(400).json({ error: 'Describe what you want to build.' })
  if (idea.length > 600) return res.status(400).json({ error: 'Prompt too long — 600 characters max.' })

  const result = await runChain({
    system: SYSTEM_PROMPT,
    user: buildUserPrompt(idea),
    requested,
    normalize: (raw) => normalizeSchema(raw, idea),
  })

  if (result.value) {
    return res.json({
      schema: result.value,
      provider: result.provider,
      providerLabel: result.providerLabel,
      model: result.model,
      latencyMs: result.latencyMs,
      fallback: false,
      errors: result.errors,
    })
  }

  // Local generator: never fail, always return a usable page.
  res.json({
    schema: fallbackSchema(idea),
    provider: 'local',
    providerLabel: 'Local generator',
    model: 'heuristic-v1',
    latencyMs: 12,
    fallback: true,
    errors: result.errors,
  })
})

/* ------------------------------------------------------------------ */
/* Refine a single section with AI                                     */
/* ------------------------------------------------------------------ */

const REFINE_SYSTEM = `You rewrite ONE section of a landing page as STRICT JSON. No prose, no markdown.
Return exactly:
{ "type": "hero|features|stats|pricing|testimonial|faq|form|gallery|cta", "eyebrow": "optional", "heading": "...", "subheading": "optional", "items": [{"title":"...","text":"..."}], "cta": {"label":"..."} }
Rules: keep the same "type" as the input section; write specific, concrete copy; respect the user's instruction; keep strings short. JSON only.`

app.post('/api/refine', rateLimit, async (req, res) => {
  const idea = String(req.body?.idea || '').slice(0, 400)
  const instruction = String(req.body?.instruction || 'Make it sharper and more specific.').slice(0, 300)
  const section = req.body?.section
  const requested = String(req.body?.model || 'auto')
  if (!section || typeof section !== 'object') return res.status(400).json({ error: 'Missing section' })

  const result = await runChain({
    system: REFINE_SYSTEM,
    user: `Product idea: ${idea}\n\nCurrent section JSON:\n${JSON.stringify(section)}\n\nInstruction: ${instruction}\n\nRewrite the section now as JSON only.`,
    requested,
    normalize: (raw) => {
      const next = normalizeSection({ ...raw, type: raw?.type || section.type }, 0)
      // Preserve the original id so the UI updates in place.
      return { ...next, id: section.id }
    },
  })

  if (!result.value) {
    return res.status(502).json({
      error: 'All providers are busy right now. Try again in a moment.',
      errors: result.errors,
    })
  }
  res.json({
    section: result.value,
    provider: result.provider,
    providerLabel: result.providerLabel,
    model: result.model,
    latencyMs: result.latencyMs,
    errors: result.errors,
  })
})

/* ------------------------------------------------------------------ */
/* Auth                                                                */
/* ------------------------------------------------------------------ */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const userDTO = (u) => ({ id: u.id, email: u.email, name: u.name, createdAt: u.createdAt })

app.post('/api/auth/register', rateLimit, async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase()
  const name = String(req.body?.name || '').trim().slice(0, 60)
  const password = String(req.body?.password || '')
  if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' })
  if (name.length < 2) return res.status(400).json({ error: 'Tell us your name.' })
  if (password.length < 6) return res.status(400).json({ error: 'Password needs at least 6 characters.' })

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) return res.status(409).json({ error: 'That email is already registered — sign in instead.' })

  const user = await prisma.user.create({
    data: { email, name, password: hashPassword(password) },
  })
  setSession(req, res, user.id)
  res.status(201).json({ user: userDTO(user) })
})

app.post('/api/auth/login', rateLimit, async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase()
  const password = String(req.body?.password || '')
  const user = await prisma.user.findUnique({ where: { email } })
  if (!user || !verifyPassword(password, user.password)) {
    return res.status(401).json({ error: 'Wrong email or password.' })
  }
  setSession(req, res, user.id)
  res.json({ user: userDTO(user) })
})

app.post('/api/auth/logout', (req, res) => {
  clearSession(res)
  res.json({ ok: true })
})

app.get('/api/auth/me', async (req, res) => {
  const session = currentUser(req)
  if (!session) return res.json({ user: null })
  const user = await prisma.user.findUnique({ where: { id: session.uid } })
  res.json({ user: user ? userDTO(user) : null })
})

/* ------------------------------------------------------------------ */
/* Projects + versions                                                 */
/* ------------------------------------------------------------------ */

function slugify(value) {
  return (
    String(value || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'build'
  )
}

async function uniqueSlug(base) {
  let slug = slugify(base)
  let n = 2
  // eslint-disable-next-line no-await-in-loop
  while (await prisma.publish.findUnique({ where: { slug } })) {
    slug = `${slugify(base)}-${n++}`
  }
  return slug
}

async function ownedProject(req, res) {
  const project = await prisma.project.findFirst({
    where: { id: req.params.id, userId: req.userId },
    include: { publish: true },
  })
  if (!project) {
    res.status(404).json({ error: 'Project not found' })
    return null
  }
  return project
}

app.get('/api/projects', requireAuth, async (req, res) => {
  const projects = await prisma.project.findMany({
    where: { userId: req.userId },
    orderBy: { updatedAt: 'desc' },
    include: { publish: true },
  })
  res.json({ projects: projects.map(projectDTO) })
})

app.post('/api/projects', requireAuth, async (req, res) => {
  const name = String(req.body?.name || 'Untitled project').slice(0, 80)
  const idea = String(req.body?.idea || '').slice(0, 600)
  const schema = req.body?.schema
  if (!schema || !Array.isArray(schema.sections)) {
    return res.status(400).json({ error: 'A schema with sections is required.' })
  }
  const provider = String(req.body?.provider || 'local').slice(0, 40)

  const project = await prisma.project.create({
    data: {
      name,
      idea,
      schema: stringifySchema(schema),
      provider,
      userId: req.userId,
      versions: {
        create: { label: 'initial', schema: stringifySchema(schema), provider },
      },
    },
    include: { publish: true },
  })
  res.status(201).json({ project: projectDTO(project) })
})

app.get('/api/projects/:id', requireAuth, async (req, res) => {
  const project = await ownedProject(req, res)
  if (!project) return
  const versions = await prisma.version.findMany({
    where: { projectId: project.id },
    orderBy: { createdAt: 'desc' },
    take: 40,
  })
  res.json({
    project: projectDTO(project),
    versions: versions.map((v) => ({
      id: v.id,
      label: v.label,
      provider: v.provider,
      createdAt: v.createdAt,
    })),
  })
})

app.put('/api/projects/:id', requireAuth, async (req, res) => {
  const project = await ownedProject(req, res)
  if (!project) return

  const data = {}
  if (req.body?.name) data.name = String(req.body.name).slice(0, 80)
  const provider = String(req.body?.provider || project.provider).slice(0, 40)
  data.provider = provider

  const schema = req.body?.schema
  if (schema && Array.isArray(schema.sections)) {
    data.schema = stringifySchema(schema)
  }

  const updated = await prisma.project.update({
    where: { id: project.id },
    data,
    include: { publish: true },
  })

  if (data.schema) {
    await prisma.version.create({
      data: {
        projectId: project.id,
        label: String(req.body?.label || 'edit').slice(0, 40),
        schema: data.schema,
        provider,
      },
    })
  }

  res.json({ project: projectDTO(updated) })
})

app.delete('/api/projects/:id', requireAuth, async (req, res) => {
  const project = await ownedProject(req, res)
  if (!project) return
  await prisma.project.delete({ where: { id: project.id } })
  res.json({ ok: true })
})

app.post('/api/projects/:id/restore', requireAuth, async (req, res) => {
  const project = await ownedProject(req, res)
  if (!project) return
  const versionId = String(req.body?.versionId || '')
  const version = await prisma.version.findFirst({ where: { id: versionId, projectId: project.id } })
  if (!version) return res.status(404).json({ error: 'Version not found' })

  const updated = await prisma.project.update({
    where: { id: project.id },
    data: { schema: version.schema, provider: version.provider },
    include: { publish: true },
  })
  await prisma.version.create({
    data: { projectId: project.id, label: 'restored', schema: version.schema, provider: version.provider },
  })
  res.json({ project: projectDTO(updated) })
})

/* ------------------------------------------------------------------ */
/* Publish                                                             */
/* ------------------------------------------------------------------ */

app.post('/api/projects/:id/publish', requireAuth, async (req, res) => {
  const project = await ownedProject(req, res)
  if (!project) return

  const schema = project.schema
  const existing = project.publish
  const slug = existing?.slug || (await uniqueSlug(req.body?.slug || project.name))

  const publish = existing
    ? await prisma.publish.update({ where: { projectId: project.id }, data: { schema } })
    : await prisma.publish.create({ data: { projectId: project.id, slug, schema } })

  await prisma.version.create({
    data: { projectId: project.id, label: 'published', schema, provider: project.provider },
  })

  res.json({ slug: publish.slug, url: `/p/${publish.slug}`, publishedAt: publish.publishedAt })
})

app.delete('/api/projects/:id/publish', requireAuth, async (req, res) => {
  const project = await ownedProject(req, res)
  if (!project) return
  if (project.publish) await prisma.publish.delete({ where: { projectId: project.id } })
  res.json({ ok: true })
})

/* ------------------------------------------------------------------ */
/* Public published page                                               */
/* ------------------------------------------------------------------ */

app.get('/p/:slug', async (req, res) => {
  const publish = await prisma.publish.findUnique({ where: { slug: req.params.slug } })
  if (!publish) {
    return res
      .status(404)
      .send('<!doctype html><meta charset="utf-8"><title>Not found</title><body style="font-family:system-ui;background:#0a0a0c;color:#f6f4ef;display:grid;place-items:center;height:100vh;margin:0"><div style="text-align:center"><h1 style="letter-spacing:-.03em">404</h1><p style="color:#a1a1aa">This build is not published (or was removed).</p></div>')
  }
  prisma.publish
    .update({ where: { slug: publish.slug }, data: { views: { increment: 1 } } })
    .catch(() => {})
  const origin = `${req.protocol}://${req.get('host')}`
  res.type('html').send(renderPage(parseSchema(publish.schema), { slug: publish.slug, origin }))
})

/* ------------------------------------------------------------------ */
/* Static build + SPA fallback                                         */
/* ------------------------------------------------------------------ */

const dist = path.join(__dirname, '..', 'dist')
if (fs.existsSync(dist)) {
  app.use(express.static(dist, { maxAge: isProd ? '1h' : 0 }))
  app.get(/^(?!\/api|\/p\/).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')))
}

app.use((err, _req, res, _next) => {
  console.error('[canvas]', redact(err?.stack || err?.message || err))
  if (res.headersSent) return
  res.status(500).json({ error: 'Server error' })
})

app.listen(PORT, () => {
  console.log(`Canvas API v2 on http://127.0.0.1:${PORT}`)
  if (!process.env.AUTH_SECRET) {
    console.warn('  [warn] AUTH_SECRET is not set — using an insecure dev default. Set it before deploying.')
  }
  for (const p of providerStatus()) {
    console.log(`  ${p.configured ? 'ready ' : 'no key'}  ${p.label.padEnd(10)} ${p.model}`)
  }
  console.log('  auth · projects · versions · publish · refine — enabled')
})
