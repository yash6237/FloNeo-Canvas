import { useEffect, useMemo, useRef, useState, lazy, Suspense } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  BookOpen,
  Boxes,
  Cloud,
  CornerDownLeft,
  Download,
  FilePlus2,
  History,
  Layers,
  Link2,
  LogOut,
  Moon,
  PencilRuler,
  Redo2,
  Save,
  Share2,
  Sparkles,
  Sun,
  Undo2,
  Wand2,
  CheckCircle2,
  AlertTriangle,
  X,
  Cpu,
  Zap,
} from 'lucide-react'
import Nav from './components/Nav'
import Footer from './components/Footer'
import PromptBar from './components/PromptBar'
import Studio from './components/Studio'
import AuthModal from './components/AuthModal'
import PublishModal from './components/PublishModal'
import ProjectsModal from './components/ProjectsModal'
import CommandPalette, { type Command } from './components/CommandPalette'

const Hero3D = lazy(() => import('./components/Hero3D'))
import { generate, getHealth } from './lib/api'
import { cloud, refineSection } from './lib/cloud'
import { DEMO_SCHEMA } from './lib/demo'
import { downloadHtml } from './lib/exportHtml'
import { shareUrl, schemaFromLocation } from './lib/share'
import {
  loadBuilds,
  saveBuild,
  updateBuild,
  deleteBuild,
  saveDraft,
  loadDraft,
  rememberProject,
} from './lib/storage'
import type {
  CloudProject,
  CloudUser,
  CloudVersion,
  PanelTab,
  ProviderInfo,
  Schema,
  Section,
  SectionType,
  SavedBuild,
} from './types'

type Meta = { providerLabel: string; model: string; latencyMs: number; fallback: boolean } | null
type Toast = { kind: 'ok' | 'err'; message: string } | null

const uid = (prefix: string) => `${prefix}_${Math.random().toString(36).slice(2, 8)}`

function makeSection(type: SectionType): Section {
  const base: Section = { id: uid('s'), type, heading: 'New section' }
  switch (type) {
    case 'hero':
      return { ...base, eyebrow: 'New', heading: 'A headline that earns attention', subheading: 'One clear sentence about the value you offer.', cta: { label: 'Get started' } }
    case 'stats':
      return { ...base, heading: 'The numbers', items: [
        { id: uid('i'), title: '10x', text: 'faster to first draft' },
        { id: uid('i'), title: '80%', text: 'less boilerplate' },
        { id: uid('i'), title: '0', text: 'lock-in' },
      ] }
    case 'pricing':
      return { ...base, heading: 'Simple pricing', items: [
        { id: uid('i'), title: 'Starter — $0', text: 'Everything you need to try it out.' },
        { id: uid('i'), title: 'Team — $29', text: 'Collaboration and more history.' },
        { id: uid('i'), title: 'Scale — $99', text: 'Advanced controls and support.' },
      ] }
    case 'testimonial':
      return { ...base, heading: 'What people say', items: [
        { id: uid('i'), title: 'A happy customer', text: 'This changed how we ship interfaces.' },
        { id: uid('i'), title: 'Another customer', text: 'Fast, clear and easy to own.' },
      ] }
    case 'faq':
      return { ...base, heading: 'Questions', items: [
        { id: uid('i'), title: 'How does it work?', text: 'Describe, generate, edit and export.' },
        { id: uid('i'), title: 'Can I export?', text: 'Yes — the output is yours.' },
      ] }
    case 'form':
      return { ...base, heading: 'Get in touch', subheading: 'Leave your email and we will reach out.', cta: { label: 'Send' } }
    case 'gallery':
      return { ...base, heading: 'Selected work', items: [
        { id: uid('i'), title: 'Project one', text: 'A short description of the work.' },
        { id: uid('i'), title: 'Project two', text: 'A short description of the work.' },
        { id: uid('i'), title: 'Project three', text: 'A short description of the work.' },
      ] }
    case 'cta':
      return { ...base, heading: 'Ready to build?', subheading: 'Start with a sentence.', cta: { label: 'Get started' } }
    default:
      return { ...base, heading: 'Why it matters', items: [
        { id: uid('i'), title: 'Fast', text: 'A real starting point in seconds.' },
        { id: uid('i'), title: 'Direct', text: 'Edit on the canvas, not with prompts.' },
        { id: uid('i'), title: 'Yours', text: 'Export clean HTML you control.' },
      ] }
  }
}

/** Re-id a section so a duplicated copy never shares keys with its source. */
function cloneSection(section: Section): Section {
  return {
    ...section,
    id: uid('s'),
    items: section.items?.map((it) => ({ ...it, id: uid('i') })),
  }
}

export default function App() {
  const [providers, setProviders] = useState<ProviderInfo[]>([])
  const [online, setOnline] = useState<boolean | null>(null)
  const [prompt, setPrompt] = useState('A booking page for my yoga studio with classes and deposits')
  const [model, setModel] = useState('auto')
  const [schema, setSchema] = useState<Schema>(DEMO_SCHEMA)
  const [selectedId, setSelectedId] = useState<string | null>(DEMO_SCHEMA.sections[0].id)
  const [meta, setMeta] = useState<Meta>(null)
  const [generating, setGenerating] = useState(false)
  const [refining, setRefining] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [builds, setBuilds] = useState<SavedBuild[]>([])
  const [currentBuildId, setCurrentBuildId] = useState<string | null>(null)
  const [toast, setToast] = useState<Toast>(null)
  const toastTimer = useRef<number | null>(null)

  /* ---------------- undo / redo ---------------- */
  const [past, setPast] = useState<Schema[]>([])
  const [future, setFuture] = useState<Schema[]>([])
  const schemaRef = useRef(schema)
  const lastCommit = useRef(0)

  /* ---------------- cloud ---------------- */
  const [user, setUser] = useState<CloudUser | null>(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [projectsOpen, setProjectsOpen] = useState(false)
  const [publishOpen, setPublishOpen] = useState(false)
  const [projects, setProjects] = useState<CloudProject[]>([])
  const [projectsLoading, setProjectsLoading] = useState(false)
  const [projectId, setProjectId] = useState<string | null>(null)
  const [publishedSlug, setPublishedSlug] = useState<string | null>(null)
  const [versions, setVersions] = useState<CloudVersion[]>([])
  const [versionsLoading, setVersionsLoading] = useState(false)
  const [restoringId, setRestoringId] = useState<string | null>(null)
  const [publishBusy, setPublishBusy] = useState(false)
  const [publishError, setPublishError] = useState<string | null>(null)
  const [panelTab, setPanelTab] = useState<PanelTab>('inspect')
  const [paletteOpen, setPaletteOpen] = useState(false)

  const notify = (kind: 'ok' | 'err', message: string) => {
    setToast({ kind, message })
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 3800)
  }

  /* ---------------- boot: providers, storage, share link, session ---------------- */
  useEffect(() => {
    let cancelled = false
    getHealth().then((h) => {
      if (cancelled) return
      if (h) {
        setProviders(h.providers)
        setOnline(h.configured)
      } else {
        setOnline(false)
      }
    })

    setBuilds(loadBuilds())

    const fromHash = schemaFromLocation()
    if (fromHash) {
      setSchema(fromHash)
      schemaRef.current = fromHash
      setSelectedId(fromHash.sections[0]?.id ?? null)
      setMeta({ providerLabel: 'Shared link', model: 'snapshot', latencyMs: 0, fallback: false })
      setDirty(false)
    } else {
      const draft = loadDraft()
      if (draft) {
        setSchema(draft.schema)
        schemaRef.current = draft.schema
        setSelectedId(draft.schema.sections[0]?.id ?? null)
        setMeta({ providerLabel: draft.provider, model: 'draft', latencyMs: 0, fallback: false })
      }
    }

    cloud
      .me()
      .then((res) => {
        if (cancelled) return
        setUser(res.user)
      })
      .catch(() => {
        /* API offline — stay in local mode */
      })

    return () => {
      cancelled = true
    }
  }, [])

  /* keep schemaRef in sync even if something sets schema directly */
  useEffect(() => {
    schemaRef.current = schema
  }, [schema])

  /* ---------------- autosave draft ---------------- */
  useEffect(() => {
    const t = window.setTimeout(() => {
      saveDraft(schema, meta?.providerLabel || 'demo')
    }, 700)
    return () => window.clearTimeout(t)
  }, [schema, meta])

  /* ---------------- keyboard shortcuts ---------------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const typing =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable
      const mod = e.ctrlKey || e.metaKey
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((v) => !v)
        return
      }
      if (typing) return
      if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) redo()
        else undo()
      }
      if (mod && e.key.toLowerCase() === 'y') {
        e.preventDefault()
        redo()
      }
      if (mod && e.key.toLowerCase() === 's') {
        e.preventDefault()
        onSaveLocal()
      }
      if (mod && e.key.toLowerCase() === 'e') {
        e.preventDefault()
        onExport()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [past, future])

  /* ---------------- history core ---------------- */
  const commit = (next: Schema, coalesce = true) => {
    const prev = schemaRef.current
    if (next === prev) return
    const now = Date.now()
    if (!coalesce || now - lastCommit.current > 650) {
      setPast((p) => [...p.slice(-59), prev])
      setFuture([])
    }
    lastCommit.current = now
    schemaRef.current = next
    setSchema(next)
    setDirty(true)
  }

  const resetHistory = (next: Schema) => {
    schemaRef.current = next
    setSchema(next)
    setPast([])
    setFuture([])
    setDirty(false)
  }

  const undo = () => {
    if (!past.length) return
    const prev = past[past.length - 1]
    // Side effects stay outside the state updater: StrictMode runs updaters twice.
    setFuture([schemaRef.current, ...future].slice(0, 60))
    setPast(past.slice(0, -1))
    schemaRef.current = prev
    setSchema(prev)
    setDirty(true)
  }

  const redo = () => {
    if (!future.length) return
    const next = future[0]
    setPast([...past.slice(-59), schemaRef.current])
    setFuture(future.slice(1))
    schemaRef.current = next
    setSchema(next)
    setDirty(true)
  }

  /* ---------------- editing ---------------- */
  const updateProject = (patch: Partial<Schema>) => {
    commit({ ...schemaRef.current, ...patch })
  }

  const updateSection = (id: string, patch: Partial<Section>) => {
    const prev = schemaRef.current
    commit({ ...prev, sections: prev.sections.map((s) => (s.id === id ? { ...s, ...patch } : s)) })
  }

  const updateItem = (sectionId: string, itemId: string, patch: { title?: string; text?: string }) => {
    const prev = schemaRef.current
    commit({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === sectionId
          ? { ...s, items: s.items?.map((it) => (it.id === itemId ? { ...it, ...patch } : it)) }
          : s,
      ),
    })
  }

  const moveSection = (id: string, dir: -1 | 1) => {
    const prev = schemaRef.current
    const i = prev.sections.findIndex((s) => s.id === id)
    if (i < 0) return
    const j = i + dir
    if (j < 0 || j >= prev.sections.length) return
    const sections = [...prev.sections]
    ;[sections[i], sections[j]] = [sections[j], sections[i]]
    commit({ ...prev, sections }, false)
  }

  const reorderSection = (from: number, to: number) => {
    const prev = schemaRef.current
    if (from === to || from < 0 || to < 0 || from >= prev.sections.length || to >= prev.sections.length) return
    const sections = [...prev.sections]
    const [moved] = sections.splice(from, 1)
    sections.splice(to, 0, moved)
    commit({ ...prev, sections }, false)
  }

  const deleteSection = (id: string) => {
    const prev = schemaRef.current
    if (prev.sections.length <= 1) return
    const sections = prev.sections.filter((s) => s.id !== id)
    // Selection is computed outside the reducer so StrictMode double-invokes stay safe.
    if (selectedId === id) setSelectedId(sections[0]?.id ?? null)
    commit({ ...prev, sections }, false)
  }

  const duplicateSection = (id: string) => {
    const prev = schemaRef.current
    const i = prev.sections.findIndex((s) => s.id === id)
    if (i < 0) return
    const copy = cloneSection(prev.sections[i])
    const sections = [...prev.sections.slice(0, i + 1), copy, ...prev.sections.slice(i + 1)]
    commit({ ...prev, sections }, false)
    setSelectedId(copy.id)
  }

  const addSection = (type: SectionType) => {
    const prev = schemaRef.current
    const section = makeSection(type)
    commit({ ...prev, sections: [...prev.sections, section] }, false)
    setSelectedId(section.id)
  }

  /* ---------------- AI ---------------- */
  const onGenerate = async () => {
    if (generating) return
    setGenerating(true)
    try {
      const res = await generate(prompt, model)
      setSchema(res.schema)
      schemaRef.current = res.schema
      setPast([])
      setFuture([])
      setSelectedId(res.schema.sections[0]?.id ?? null)
      setMeta({
        providerLabel: res.providerLabel,
        model: res.model,
        latencyMs: res.latencyMs,
        fallback: res.fallback,
      })
      setDirty(true)
      setCurrentBuildId(null)
      setProjectId(null)
      setPublishedSlug(null)
      setVersions([])
      rememberProject(null)
      if (res.fallback) notify('ok', 'All AI providers busy — generated a local starting point.')
      else notify('ok', `Generated with ${res.providerLabel} in ${res.latencyMs}ms`)
      window.setTimeout(() => {
        document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 120)
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Generation failed')
    } finally {
      setGenerating(false)
    }
  }

  const onRefine = async (instruction: string) => {
    const section = schemaRef.current.sections.find((s) => s.id === selectedId)
    if (!section || refining) return
    setRefining(true)
    try {
      const res = await refineSection({ idea: prompt, section, instruction, model })
      const prev = schemaRef.current
      commit({
        ...prev,
        sections: prev.sections.map((s) => (s.id === section.id ? { ...res.section, id: s.id } : s)),
      }, false)
      notify('ok', `Rewritten with ${res.providerLabel}`)
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Rewrite failed')
    } finally {
      setRefining(false)
    }
  }

  /* ---------------- local save / export / share ---------------- */
  const onSaveLocal = () => {
    if (currentBuildId) {
      setBuilds(updateBuild(currentBuildId, schemaRef.current))
      notify('ok', 'Build updated')
    } else {
      const next = saveBuild(schemaRef.current, meta?.providerLabel || 'demo')
      setBuilds(next)
      setCurrentBuildId(next[0]?.id ?? null)
      notify('ok', 'Build saved locally')
    }
    setDirty(false)
  }

  const onExport = () => {
    downloadHtml(schemaRef.current)
    notify('ok', 'Exported standalone HTML')
  }

  const onShare = async () => {
    const url = shareUrl(schemaRef.current)
    window.history.replaceState(null, '', url)
    try {
      await navigator.clipboard.writeText(url)
      notify('ok', 'Shareable link copied to clipboard')
    } catch {
      notify('ok', 'Share link is in the address bar')
    }
  }

  /* ---------------- cloud helpers ---------------- */
  const refreshProjects = async () => {
    if (!user) return
    setProjectsLoading(true)
    try {
      const res = await cloud.list()
      setProjects(res.projects)
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Could not load projects')
    } finally {
      setProjectsLoading(false)
    }
  }

  const loadVersions = async (id: string) => {
    setVersionsLoading(true)
    try {
      const res = await cloud.get(id)
      setVersions(res.versions)
      setSchema(res.project.schema)
      schemaRef.current = res.project.schema
      setPublishedSlug(res.project.publish?.slug ?? null)
    } catch {
      setVersions([])
    } finally {
      setVersionsLoading(false)
    }
  }

  /** Make sure the current canvas exists in the cloud, returning its id. */
  const ensureCloudProject = async (): Promise<string | null> => {
    if (!user) {
      setAuthOpen(true)
      return null
    }
    const provider = meta?.providerLabel || 'local'
    if (projectId) {
      await cloud.update(projectId, { schema: schemaRef.current, provider, label: 'edit' })
      return projectId
    }
    const res = await cloud.create({
      name: schemaRef.current.title,
      idea: prompt,
      schema: schemaRef.current,
      provider,
    })
    setProjectId(res.project.id)
    setPublishedSlug(null)
    rememberProject(res.project.id)
    setVersions([])
    refreshProjects()
    return res.project.id
  }

  const onSaveCloud = async () => {
    try {
      const id = await ensureCloudProject()
      if (!id) return
      setDirty(false)
      notify('ok', 'Saved to your cloud workspace')
      loadVersions(id)
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Cloud save failed')
    }
  }

  const onPublish = async () => {
    setPublishBusy(true)
    setPublishError(null)
    try {
      const id = await ensureCloudProject()
      if (!id) return
      const res = await cloud.publish(id)
      setPublishedSlug(res.slug)
      setPublishOpen(true)
      setDirty(false)
      notify('ok', 'Published — your public link is ready')
      loadVersions(id)
      refreshProjects()
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Publish failed'
      setPublishError(message)
      notify('err', message)
    } finally {
      setPublishBusy(false)
    }
  }

  const onRestoreVersion = async (versionId: string) => {
    if (!projectId) return
    setRestoringId(versionId)
    try {
      const res = await cloud.restore(projectId, versionId)
      resetHistory(res.project.schema)
      setSelectedId(res.project.schema.sections[0]?.id ?? null)
      setMeta({ providerLabel: res.project.provider, model: 'restored', latencyMs: 0, fallback: false })
      notify('ok', 'Snapshot restored — a copy of the previous state was kept')
      loadVersions(projectId)
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Restore failed')
    } finally {
      setRestoringId(null)
    }
  }

  const onSaveSnapshot = async () => {
    if (!projectId) return
    try {
      await cloud.update(projectId, {
        schema: schemaRef.current,
        provider: meta?.providerLabel || 'local',
        label: 'snapshot',
      })
      notify('ok', 'Snapshot saved')
      loadVersions(projectId)
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Snapshot failed')
    }
  }

  const onOpenProject = async (id: string) => {
    try {
      const res = await cloud.get(id)
      resetHistory(res.project.schema)
      setSelectedId(res.project.schema.sections[0]?.id ?? null)
      setProjectId(res.project.id)
      setPublishedSlug(res.project.publish?.slug ?? null)
      setVersions(res.versions)
      setMeta({ providerLabel: res.project.provider, model: 'cloud', latencyMs: 0, fallback: false })
      rememberProject(res.project.id)
      setProjectsOpen(false)
      notify('ok', `Opened “${res.project.name}”`)
      window.setTimeout(() => {
        document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 120)
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Could not open project')
    }
  }

  const onDeleteProject = async (id: string) => {
    if (!window.confirm('Delete this project and its publish link? This cannot be undone.')) return
    try {
      await cloud.remove(id)
      setProjects((p) => p.filter((x) => x.id !== id))
      if (projectId === id) {
        setProjectId(null)
        setPublishedSlug(null)
        setVersions([])
        rememberProject(null)
      }
      notify('ok', 'Project deleted')
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Delete failed')
    }
  }

  const onCloud = () => {
    if (user) {
      setProjectsOpen(true)
      refreshProjects()
    } else {
      setAuthOpen(true)
    }
  }

  const signOut = async () => {
    try {
      await cloud.logout()
    } catch {
      /* ignore */
    }
    setUser(null)
    setProjectId(null)
    setPublishedSlug(null)
    setVersions([])
    setProjects([])
    notify('ok', 'Signed out')
  }

  /* ---------------- command palette ---------------- */
  const commands: Command[] = useMemo(
    () => [
      { id: 'save', label: 'Save build locally', hint: 'ctrl+s', icon: Save, run: onSaveLocal },
      { id: 'cloud', label: user ? 'Save to cloud workspace' : 'Sign in / create account', hint: 'cloud', icon: Cloud, run: user ? onSaveCloud : () => setAuthOpen(true) },
      { id: 'publish', label: 'Publish public link', hint: 'share', icon: Link2, run: () => { setPublishOpen(true); if (!publishedSlug && projectId) setPublishOpen(true) } },
      { id: 'share', label: 'Copy shareable canvas link', hint: 'link', icon: Share2, run: onShare },
      { id: 'export', label: 'Export standalone HTML', hint: 'ctrl+e', icon: Download, run: onExport },
      { id: 'undo', label: 'Undo last change', hint: 'ctrl+z', icon: Undo2, run: undo },
      { id: 'redo', label: 'Redo change', hint: 'ctrl+shift+z', icon: Redo2, run: redo },
      { id: 'versions', label: 'Open version history', hint: 'history', icon: History, run: () => { setPanelTab('versions'); document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' }) } },
      { id: 'projects', label: 'Browse cloud projects', hint: 'projects', icon: Layers, run: onCloud },
      { id: 'theme', label: `Switch to ${schema.theme.mode === 'dark' ? 'light' : 'dark'} mode`, hint: 'theme', icon: schema.theme.mode === 'dark' ? Sun : Moon, run: () => updateProject({ theme: { ...schemaRef.current.theme, mode: schemaRef.current.theme.mode === 'dark' ? 'light' : 'dark' } }) },
      { id: 'new', label: 'Start a new build', hint: 'new', icon: FilePlus2, run: () => document.getElementById('compose')?.scrollIntoView({ behavior: 'smooth', block: 'start' }) },
      ...(user ? [{ id: 'signout', label: 'Sign out', hint: 'account', icon: LogOut, run: signOut }] : []),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, projectId, publishedSlug, schema.theme.mode],
  )

  return (
    <div id="top" className="relative min-h-screen bg-ink text-paper">
      <Nav online={online} />

      {/* HERO */}
      <section id="compose" className="relative overflow-hidden pt-24">
        <div className="pointer-events-none absolute inset-y-0 right-0 z-0 w-full opacity-50 lg:w-[56%] lg:opacity-100">
          <Suspense fallback={<div className="h-full w-full bg-[radial-gradient(circle_at_60%_40%,rgba(255,178,36,0.12),transparent_60%)]" />}>
            <Hero3D accent={schema.theme.accent} />
          </Suspense>
        </div>
        <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-ink via-ink/85 to-transparent lg:via-ink/50" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-32 bg-gradient-to-t from-ink to-transparent" />

        <div className="relative z-10 mx-auto max-w-[1500px] px-4 pb-16 pt-10 sm:px-6">
          <div className="grid items-center gap-8 lg:min-h-[calc(92vh-6rem)] lg:grid-cols-2">
            <div className="max-w-2xl">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/55">
                  Describe → Generate → Edit → Own
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.05 }}
                className="text-balance font-display text-[clamp(2.6rem,6vw,5rem)] font-semibold leading-[0.98] tracking-[-0.03em]"
              >
                Turn a sentence into an
                <span className="text-accent"> interface</span> you can edit.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.12 }}
                className="mt-5 max-w-xl text-[15px] leading-relaxed text-white/55 sm:text-base"
              >
                Describe what you want to build. A structured starting page is generated in seconds. Then click any
                element and change it directly — no re-prompting for every small fix. Save versions, publish a link,
                export clean HTML.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.18 }}
                className="mt-8"
              >
                <PromptBar
                  value={prompt}
                  onChange={setPrompt}
                  model={model}
                  setModel={setModel}
                  providers={providers}
                  loading={generating}
                  onGenerate={onGenerate}
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] text-white/35"
              >
                <span className="flex items-center gap-1.5"><Cpu size={12} /> {providers.filter((p) => p.configured).length || 3} AI providers</span>
                <span className="flex items-center gap-1.5"><Zap size={12} /> local fallback, always works</span>
                <span className="flex items-center gap-1.5"><CornerDownLeft size={12} /> ctrl+k for commands</span>
              </motion.div>
            </div>

            <div className="hidden h-[520px] lg:block" aria-hidden />
          </div>
        </div>

        {/* marquee */}
        <div className="relative z-10 border-y border-white/10 bg-black/30 py-2.5">
          <div className="flex overflow-hidden">
            <div className="marquee flex shrink-0 items-center gap-8 whitespace-nowrap pr-8 font-mono text-[10px] uppercase tracking-[0.2em] text-white/25">
              {Array.from({ length: 2 }).map((_, k) => (
                <span key={k} className="flex items-center gap-8">
                  <span>describe it</span><span className="text-accent">→</span>
                  <span>generate it</span><span className="text-accent">→</span>
                  <span>edit on canvas</span><span className="text-accent">→</span>
                  <span>version it</span><span className="text-accent">→</span>
                  <span>publish & own it</span><span className="text-accent">→</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* LOOP */}
      <section id="loop" className="relative mx-auto max-w-[1500px] px-4 py-20 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">The loop</div>
            <h2 className="mt-3 text-balance font-display text-[clamp(1.8rem,3.4vw,2.8rem)] font-semibold leading-tight tracking-tight">
              Four stages. The fourth hands back to the first.
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/50">
              That is what building something actually looks like. The model runs only the second stage — you stay in
              control of the rest.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-[12px] text-white/50">
              <Sparkles size={14} className="text-accent" />
              Everything below is live. Scroll to the studio and try it.
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { n: '01', icon: BookOpen, title: 'Describe', text: 'Write the screen the way you would explain it to a person. The idea can be rough.' },
              { n: '02', icon: Wand2, title: 'Generate', text: 'A useful starting interface with layout, content and actions appears in seconds.' },
              { n: '03', icon: PencilRuler, title: 'Edit', text: 'Click any element and change the copy, style or position directly on the canvas.' },
              { n: '04', icon: Boxes, title: 'Own', text: 'Version, publish or export a clean, standalone page. What you build leaves with you.' },
            ].map((s, i) => (
              <motion.div
                key={s.n}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.45, delay: i * 0.06 }}
                className="group relative overflow-hidden rounded-xl border border-white/10 bg-white/[0.02] p-5 transition hover:border-white/20 hover:bg-white/[0.04]"
              >
                <div className="flex items-center justify-between">
                  <s.icon size={18} className="text-accent" />
                  <span className="font-mono text-[11px] text-white/20">{s.n}</span>
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold tracking-tight">{s.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-white/45">{s.text}</p>
                <div className="pointer-events-none absolute -bottom-8 -right-8 h-24 w-24 rounded-full bg-accent/10 blur-2xl transition group-hover:bg-accent/20" />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* STUDIO */}
      <Studio
        schema={schema}
        selectedId={selectedId}
        onSelect={setSelectedId}
        updateProject={updateProject}
        updateSection={updateSection}
        updateItem={updateItem}
        moveSection={moveSection}
        reorderSection={reorderSection}
        deleteSection={deleteSection}
        duplicateSection={duplicateSection}
        addSection={addSection}
        onExport={onExport}
        onSaveLocal={onSaveLocal}
        onShare={onShare}
        onPublish={() => setPublishOpen(true)}
        onCloud={onCloud}
        onUndo={undo}
        onRedo={redo}
        canUndo={past.length > 0}
        canRedo={future.length > 0}
        dirty={dirty}
        generating={generating}
        meta={meta}
        onNewPrompt={() => {
          document.getElementById('compose')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }}
        builds={builds}
        currentBuildId={currentBuildId}
        onLoadBuild={(b) => {
          resetHistory(b.schema)
          setSelectedId(b.schema.sections[0]?.id ?? null)
          setCurrentBuildId(b.id)
          setProjectId(null)
          setPublishedSlug(null)
          setVersions([])
          setMeta({ providerLabel: b.provider, model: 'saved', latencyMs: 0, fallback: false })
          notify('ok', `Loaded “${b.name}”`)
        }}
        onDeleteBuild={(id) => {
          setBuilds(deleteBuild(id))
          if (currentBuildId === id) setCurrentBuildId(null)
        }}
        panelTab={panelTab}
        setPanelTab={setPanelTab}
        versions={versions}
        versionsLoading={versionsLoading}
        restoringId={restoringId}
        user={user}
        onSignIn={() => setAuthOpen(true)}
        onSaveCloud={onSaveCloud}
        onRestoreVersion={onRestoreVersion}
        onRefreshVersions={() => projectId && loadVersions(projectId)}
        onSaveSnapshot={onSaveSnapshot}
        onRefine={onRefine}
        refining={refining}
        publishedSlug={publishedSlug}
        projectId={projectId}
      />

      {/* MODELS */}
      <section id="models" className="relative mx-auto max-w-[1500px] px-4 py-20 sm:px-6">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">Models</div>
            <h2 className="mt-3 font-display text-[clamp(1.8rem,3.4vw,2.8rem)] font-semibold tracking-tight">
              Pick the model. Or let it choose.
            </h2>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-white/50">
              Each build can run on a different provider. Auto falls through every configured key and finally a local
              generator, so the canvas never dead-ends.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-white/40">
            <span className={`h-1.5 w-1.5 rounded-full ${online ? 'bg-emerald-400' : 'bg-amber-400'}`} />
            {online === null ? 'checking' : online ? 'providers ready' : 'local mode'}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border border-accent/30 bg-accent/[0.06] p-5">
            <div className="flex items-center justify-between">
              <span className="font-display text-[15px] font-semibold">Auto</span>
              <Layers size={16} className="text-accent" />
            </div>
            <div className="mt-1 font-mono text-[10px] uppercase tracking-wider text-accent/80">best available → fallback</div>
            <p className="mt-3 text-[13px] leading-relaxed text-white/55">
              Tries your selected provider first, then every other configured key, then the local heuristic generator.
            </p>
          </div>

          {providers.map((p) => (
            <div key={p.id} className="rounded-xl border border-white/10 bg-white/[0.02] p-5">
              <div className="flex items-center justify-between">
                <span className="font-display text-[15px] font-semibold">{p.label}</span>
                <span
                  className={`rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider ${
                    p.configured ? 'border-emerald-500/30 text-emerald-400' : 'border-white/10 text-white/30'
                  }`}
                >
                  {p.configured ? 'key set' : 'no key'}
                </span>
              </div>
              <div className="mt-1 truncate font-mono text-[10px] text-white/35">{p.model}</div>
              <p className="mt-3 text-[13px] leading-relaxed text-white/50">
                {p.id === 'groq' && 'Fast generation with structured JSON output.'}
                {p.id === 'gemini' && 'Large context and reliable structured output.'}
                {p.id === 'openrouter' && 'Aggregator access for models not on direct keys.'}
                {p.id === 'mistral' && 'Compact European models and code-aware output.'}
                {!['groq', 'gemini', 'openrouter', 'mistral'].includes(p.id) && 'Additional provider.'}
              </p>
            </div>
          ))}

          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5">
            <div className="flex items-center justify-between">
              <span className="font-display text-[15px] font-semibold">Local</span>
              <CheckCircle2 size={16} className="text-emerald-400" />
            </div>
            <div className="mt-1 font-mono text-[10px] uppercase tracking-wider text-white/35">heuristic · always on</div>
            <p className="mt-3 text-[13px] leading-relaxed text-white/50">
              A keyword-aware generator that produces a real starting page with no network call at all.
            </p>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="relative border-y border-white/10 bg-[#0a0a0c]">
        <div className="pointer-events-none absolute inset-0 grid-bg opacity-30" />
        <div className="relative mx-auto max-w-[1500px] px-4 py-20 sm:px-6">
          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-7">
              <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">Why this exists</div>
              <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight">A working answer, not a mockup.</h2>
              <p className="mt-4 text-[14px] leading-relaxed text-white/55">
                This is an independent demo built around the loop FloNeo is productising: describe an app, generate a
                structured starting interface, edit it directly, and own the output. It ships with a real backend that
                calls multiple model providers, a local fallback so it never breaks, inline canvas editing, theme
                controls, version history and a publish link.
              </p>
              <ul className="mt-5 space-y-2 text-[13px] text-white/50">
                {[
                  'React 19 + TypeScript + Vite + Tailwind on the front end',
                  'Express + Prisma API with Groq / Gemini / OpenRouter providers and a fallback chain',
                  'Accounts with scrypt passwords, project storage, version history and publishing',
                  'Three.js / React Three Fiber hero, undo/redo, command palette, HTML export',
                ].map((t) => (
                  <li key={t} className="flex items-start gap-2">
                    <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-accent" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-7">
              <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">One change for FloNeo</div>
              <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight">Make edits compound.</h2>
              <p className="mt-4 text-[14px] leading-relaxed text-white/55">
                FloNeo already wins on control after generation. The next unlock is a persistent design system:
                reusable components and tokens that carry across every page a user builds, so a change to “primary
                button” updates the whole project instead of one screen. Pair that with a visible version history and
                a diff of what the model changed on each run, and the canvas stops being a series of pages and starts
                feeling like a product.
              </p>
              <a
                href="https://floneo.co/product"
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-medium text-accent transition hover:underline"
              >
                See what FloNeo is building <ArrowRight size={14} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative mx-auto max-w-[1500px] px-4 py-20 sm:px-6">
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.05] to-transparent p-10 text-center">
          <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-accent/20 blur-3xl" />
          <h2 className="relative text-balance font-display text-[clamp(1.8rem,4vw,3rem)] font-semibold tracking-tight">
            The thing in your notes is one sentence away.
          </h2>
          <p className="relative mx-auto mt-4 max-w-lg text-[15px] text-white/50">
            Describe it, generate a starting point, then make it yours on the canvas.
          </p>
          <a
            href="#compose"
            className="relative mt-7 inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-[14px] font-semibold text-black transition hover:brightness-110"
          >
            Start building <ArrowRight size={15} />
          </a>
        </div>
      </section>

      <Footer />

      {/* modals */}
      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onAuthed={(u) => {
          setUser(u)
          notify('ok', `Signed in as ${u.name}`)
          refreshProjects()
        }}
      />
      <ProjectsModal
        open={projectsOpen}
        onClose={() => setProjectsOpen(false)}
        user={user}
        projects={projects}
        loading={projectsLoading}
        onSignIn={() => {
          setProjectsOpen(false)
          setAuthOpen(true)
        }}
        onRefresh={refreshProjects}
        onOpen={onOpenProject}
        onDelete={onDeleteProject}
      />
      <PublishModal
        open={publishOpen}
        onClose={() => setPublishOpen(false)}
        user={user}
        onSignIn={() => {
          setPublishOpen(false)
          setAuthOpen(true)
        }}
        projectId={projectId}
        slug={publishedSlug}
        busy={publishBusy}
        error={publishError}
        onPublish={onPublish}
        onSaveCloud={onSaveCloud}
      />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} commands={commands} />

      {toast && (
        <div className="fixed bottom-5 left-1/2 z-[100] -translate-x-1/2">
          <div
            className={`flex items-center gap-2.5 rounded-lg border px-4 py-2.5 text-[13px] shadow-2xl backdrop-blur ${
              toast.kind === 'ok'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                : 'border-red-500/30 bg-red-500/10 text-red-200'
            }`}
          >
            {toast.kind === 'ok' ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}
            {toast.message}
            <button onClick={() => setToast(null)} className="ml-1 opacity-60 transition hover:opacity-100">
              <X size={13} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
