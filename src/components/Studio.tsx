import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Box,
  Cloud,
  Download,
  History,
  Layers,
  Link2,
  Loader2,
  Monitor,
  Pencil,
  Plus,
  Redo2,
  Save,
  Share2,
  Smartphone,
  Sparkles,
  Tablet,
  Undo2,
} from 'lucide-react'
import type {
  CloudUser,
  CloudVersion,
  PanelTab,
  SavedBuild,
  Schema,
  Section,
  SectionType,
  StudioDevice,
} from '../types'
import SectionRenderer from './SectionRenderer'
import Inspector from './Inspector'
import VersionPanel from './VersionPanel'

const DEVICE_WIDTH: Record<StudioDevice, string> = {
  desktop: '100%',
  tablet: '768px',
  mobile: '390px',
}

interface Props {
  schema: Schema
  selectedId: string | null
  onSelect: (id: string) => void
  updateProject: (patch: Partial<Schema>) => void
  updateSection: (id: string, patch: Partial<Section>) => void
  updateItem: (sectionId: string, itemId: string, patch: { title?: string; text?: string }) => void
  moveSection: (id: string, dir: -1 | 1) => void
  reorderSection: (from: number, to: number) => void
  deleteSection: (id: string) => void
  duplicateSection: (id: string) => void
  addSection: (type: SectionType) => void
  onExport: () => void
  onSaveLocal: () => void
  onShare: () => void
  onPublish: () => void
  onCloud: () => void
  onUndo: () => void
  onRedo: () => void
  canUndo: boolean
  canRedo: boolean
  dirty: boolean
  generating: boolean
  meta: { providerLabel: string; model: string; latencyMs: number; fallback: boolean } | null
  onNewPrompt: () => void
  builds: SavedBuild[]
  currentBuildId: string | null
  onLoadBuild: (build: SavedBuild) => void
  onDeleteBuild: (id: string) => void
  panelTab: PanelTab
  setPanelTab: (tab: PanelTab) => void
  versions: CloudVersion[]
  versionsLoading: boolean
  restoringId: string | null
  user: CloudUser | null
  onSignIn: () => void
  onSaveCloud: () => void
  onRestoreVersion: (id: string) => void
  onRefreshVersions: () => void
  onSaveSnapshot: () => void
  onRefine: (instruction: string) => void
  refining: boolean
  publishedSlug: string | null
  projectId: string | null
}

type MobileTab = 'layers' | 'preview' | 'edit'

export default function Studio(props: Props) {
  const {
    schema,
    selectedId,
    onSelect,
    generating,
    meta,
    onNewPrompt,
    panelTab,
    setPanelTab,
  } = props

  const [device, setDevice] = useState<StudioDevice>('desktop')
  const [tilt, setTilt] = useState(true)
  const [mobileTab, setMobileTab] = useState<MobileTab>('preview')
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [dropIndex, setDropIndex] = useState<number | null>(null)

  const accent = schema.theme.accent
  const dark = schema.theme.mode === 'dark'
  const frameBg = dark ? '#0b0b0c' : '#f7f5f0'

  const layerLabel = useMemo(() => (s: Section) => s.heading || s.type, [])

  const tool = (label: string) =>
    `flex h-8 items-center gap-1.5 rounded border px-2.5 text-[11px] transition`

  return (
    <section id="studio" className="relative border-y border-white/10 bg-[#0a0a0c]">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-40" />
      <div className="relative mx-auto max-w-[1500px] px-3 py-8 sm:px-6 sm:py-10">
        {/* toolbar */}
        <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-white/10 bg-white/[0.03]">
              <Sparkles size={15} className="text-accent" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate font-display text-lg font-semibold tracking-tight">{schema.title}</h2>
                {props.projectId && (
                  <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-emerald-300">
                    cloud
                  </span>
                )}
                {props.publishedSlug && (
                  <a
                    href={`/p/${props.publishedSlug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-accent/30 bg-accent/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-accent hover:underline"
                  >
                    live
                  </a>
                )}
                {meta && (
                  <span className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[10px] text-white/45">
                    {meta.fallback ? 'local fallback' : meta.providerLabel} · {meta.latencyMs}ms
                  </span>
                )}
              </div>
              <p className="text-[12px] text-white/40">
                {schema.sections.length} sections · {props.dirty ? 'unsaved changes' : 'saved'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <div className="flex overflow-hidden rounded border border-white/10">
              <button
                data-testid="studio-undo"
                onClick={props.onUndo}
                disabled={!props.canUndo}
                title="Undo (Ctrl+Z)"
                className="px-2 py-1.5 text-white/50 transition hover:text-white disabled:opacity-25"
              >
                <Undo2 size={14} />
              </button>
              <button
                data-testid="studio-redo"
                onClick={props.onRedo}
                disabled={!props.canRedo}
                title="Redo (Ctrl+Shift+Z)"
                className="border-l border-white/10 px-2 py-1.5 text-white/50 transition hover:text-white disabled:opacity-25"
              >
                <Redo2 size={14} />
              </button>
            </div>

            <div className="flex overflow-hidden rounded border border-white/10">
              {(
                [
                  ['desktop', Monitor],
                  ['tablet', Tablet],
                  ['mobile', Smartphone],
                ] as const
              ).map(([d, Icon]) => (
                <button
                  key={d}
                  onClick={() => setDevice(d)}
                  className={`px-2.5 py-1.5 transition ${
                    device === d ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white/70'
                  }`}
                  title={d}
                >
                  <Icon size={14} />
                </button>
              ))}
            </div>

            <button
              onClick={() => setTilt((v) => !v)}
              className={`${tool('')} ${
                tilt ? 'border-accent/40 bg-accent/10 text-accent' : 'border-white/10 text-white/50 hover:text-white'
              }`}
            >
              <Box size={13} /> 3D
            </button>

            <button
              data-testid="studio-share"
              onClick={props.onShare}
              className={`${tool('')} border-white/10 text-white/60 hover:border-white/25 hover:text-white`}
              title="Copy a shareable link (schema in URL)"
            >
              <Share2 size={13} /> Share
            </button>

            <button
              data-testid="studio-publish"
              onClick={props.onPublish}
              className={`${tool('')} border-white/10 text-white/60 hover:border-white/25 hover:text-white`}
            >
              <Link2 size={13} /> Publish
            </button>

            <button
              data-testid="studio-save"
              onClick={props.onSaveLocal}
              className={`${tool('')} border-white/10 text-white/60 hover:border-white/25 hover:text-white`}
            >
              <Save size={13} /> Save
            </button>

            <button
              data-testid="studio-export"
              onClick={props.onExport}
              className={`${tool('')} border-white/10 text-white/60 hover:border-white/25 hover:text-white`}
            >
              <Download size={13} /> Export
            </button>

            <button
              data-testid="studio-cloud"
              onClick={props.onCloud}
              className={`${tool('')} border-white/10 text-white/60 hover:border-white/25 hover:text-white`}
            >
              <Cloud size={13} /> {props.user ? 'Projects' : 'Sign in'}
            </button>

            <button
              onClick={onNewPrompt}
              className={`${tool('')} border-accent/40 bg-accent/10 text-accent hover:bg-accent/15`}
            >
              <Plus size={13} /> New
            </button>
          </div>
        </div>

        {/* mobile tabs */}
        <div className="mb-3 grid grid-cols-3 gap-1 rounded-lg border border-white/10 p-1 lg:hidden">
          {(
            [
              ['layers', Layers, 'Layers'],
              ['preview', Monitor, 'Preview'],
              ['edit', Pencil, 'Edit'],
            ] as const
          ).map(([id, Icon, label]) => (
            <button
              key={id}
              onClick={() => setMobileTab(id)}
              className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-[11px] transition ${
                mobileTab === id ? 'bg-white/10 text-white' : 'text-white/45'
              }`}
            >
              <Icon size={12} /> {label}
            </button>
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-[216px_minmax(0,1fr)_318px]">
          {/* layers */}
          <div
            className={`${
              mobileTab === 'layers' ? 'flex' : 'hidden'
            } max-h-[74vh] flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0e0e11] lg:flex`}
          >
            <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2.5">
              <Layers size={13} className="text-white/40" />
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">Layers</span>
              <span className="ml-auto font-mono text-[9px] text-white/25">drag to reorder</span>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {schema.sections.map((s, i) => {
                const active = selectedId === s.id
                return (
                  <button
                    key={s.id}
                    draggable
                    onDragStart={() => setDragIndex(i)}
                    onDragOver={(e) => {
                      e.preventDefault()
                      setDropIndex(i)
                    }}
                    onDragEnd={() => {
                      setDragIndex(null)
                      setDropIndex(null)
                    }}
                    onDrop={(e) => {
                      e.preventDefault()
                      if (dragIndex !== null && dragIndex !== i) props.reorderSection(dragIndex, i)
                      setDragIndex(null)
                      setDropIndex(null)
                    }}
                    onClick={() => {
                      onSelect(s.id)
                      setMobileTab('edit')
                    }}
                    className={`group mb-1 flex w-full items-center gap-2 rounded px-2 py-2 text-left transition ${
                      active
                        ? 'bg-white/[0.07] text-white'
                        : 'text-white/50 hover:bg-white/[0.04] hover:text-white/80'
                    } ${dropIndex === i && dragIndex !== null ? 'ring-1 ring-accent/60' : ''}`}
                  >
                    <span
                      className="h-6 w-1 rounded-full transition"
                      style={{ background: active ? accent : 'rgba(255,255,255,0.12)' }}
                    />
                    <span className="flex-1 truncate text-[12px]">{layerLabel(s)}</span>
                    <span className="font-mono text-[9px] uppercase text-white/25">{i + 1}</span>
                  </button>
                )
              })}
            </div>

            {props.builds.length > 0 && (
              <div className="border-t border-white/10">
                <div className="px-3 pb-1 pt-2 font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">
                  Local builds
                </div>
                <div className="max-h-32 overflow-y-auto px-1.5 pb-2">
                  {props.builds.slice(0, 6).map((b) => (
                    <div
                      key={b.id}
                      className={`mb-1 flex items-center gap-1 rounded ${
                        props.currentBuildId === b.id ? 'bg-white/[0.07]' : 'hover:bg-white/[0.04]'
                      }`}
                    >
                      <button
                        onClick={() => props.onLoadBuild(b)}
                        className="min-w-0 flex-1 truncate px-2 py-1.5 text-left text-[11px] text-white/60"
                      >
                        {b.name}
                      </button>
                      <button
                        onClick={() => props.onDeleteBuild(b.id)}
                        className="shrink-0 px-1.5 text-[10px] text-white/20 hover:text-red-400"
                        title="Delete build"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t border-white/10 px-3 py-2 text-[10px] text-white/30">
              {schema.sections.length} layers · click to select
            </div>
          </div>

          {/* preview */}
          <div className={`${mobileTab === 'preview' ? 'block' : 'hidden'} relative lg:block`}>
            <div
              className="relative transition-transform duration-500 ease-out will-change-transform"
              style={
                tilt
                  ? {
                      transform: 'perspective(1600px) rotateX(3.5deg) rotateY(-5deg)',
                      transformOrigin: 'center center',
                    }
                  : undefined
              }
            >
              <div
                className="pointer-events-none absolute -inset-6 -z-10 rounded-[28px] opacity-70 blur-2xl"
                style={{ background: `radial-gradient(circle at 50% 30%, ${accent}22, transparent 70%)` }}
              />
              <div className="overflow-hidden rounded-xl border border-white/12 bg-[#0e0e11] shadow-2xl">
                <div className="flex items-center gap-2 border-b border-white/10 bg-[#121216] px-3 py-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                  <div className="ml-3 flex-1 truncate rounded bg-black/40 px-3 py-1 font-mono text-[10px] text-white/35">
                    {props.publishedSlug
                      ? `canvas / p / ${props.publishedSlug}`
                      : `preview.canvas / ${schema.title.toLowerCase().replace(/\s+/g, '-')}`}
                  </div>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-white/25">
                    {meta?.fallback ? 'offline' : 'live'}
                  </span>
                </div>

                <div className="relative max-h-[68vh] overflow-y-auto">
                  <div
                    className="mx-auto w-full transition-[max-width] duration-300"
                    style={{ maxWidth: DEVICE_WIDTH[device], background: frameBg, ['--accent' as string]: accent }}
                  >
                    {generating && (
                      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#0b0b0c]/80 backdrop-blur">
                        <Loader2 size={22} className="animate-spin text-accent" />
                        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/60">
                          Generating interface
                        </div>
                        <div className="h-0.5 w-40 overflow-hidden rounded bg-white/10">
                          <motion.div
                            className="h-full bg-accent"
                            initial={{ x: '-100%' }}
                            animate={{ x: '100%' }}
                            transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}
                            style={{ width: '50%' }}
                          />
                        </div>
                      </div>
                    )}

                    {schema.sections.map((s, i) => (
                      <SectionRenderer
                        key={s.id}
                        section={s}
                        accent={accent}
                        mode={schema.theme.mode}
                        selected={selectedId === s.id}
                        index={i}
                        total={schema.sections.length}
                        onSelect={() => {
                          onSelect(s.id)
                          setMobileTab('edit')
                        }}
                        update={(patch) => props.updateSection(s.id, patch)}
                        updateItem={(itemId, patch) => props.updateItem(s.id, itemId, patch)}
                        onMove={(dir) => props.moveSection(s.id, dir)}
                        onDuplicate={() => props.duplicateSection(s.id)}
                        onDelete={() => props.deleteSection(s.id)}
                      />
                    ))}

                    <div
                      className="px-8 py-6 text-center text-[11px]"
                      style={{ color: dark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.4)' }}
                    >
                      {schema.title} · generated with {meta?.providerLabel || 'Canvas'} · edit anything
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-white/25">
              click to select · double-click text to edit · ctrl+z to undo
            </p>
          </div>

          {/* right panel */}
          <div
            className={`${
              mobileTab === 'edit' ? 'block' : 'hidden'
            } max-h-[74vh] overflow-hidden rounded-xl border border-white/10 bg-[#0e0e11] lg:block`}
          >
            <div className="grid grid-cols-2 gap-1 border-b border-white/10 p-1.5">
              {(
                [
                  ['inspect', Pencil, 'Inspect'],
                  ['versions', History, 'Versions'],
                ] as const
              ).map(([id, Icon, label]) => (
                <button
                  key={id}
                  onClick={() => setPanelTab(id)}
                  className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-[11px] transition ${
                    panelTab === id ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white/70'
                  }`}
                >
                  <Icon size={12} /> {label}
                  {id === 'versions' && props.versions.length > 0 && (
                    <span className="rounded-full bg-white/10 px-1.5 text-[9px] text-white/50">
                      {props.versions.length}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div className="h-[calc(74vh-42px)] overflow-hidden">
              {panelTab === 'inspect' ? (
                <Inspector
                  schema={schema}
                  selectedId={selectedId}
                  onSelect={onSelect}
                  updateProject={props.updateProject}
                  updateSection={props.updateSection}
                  updateItem={props.updateItem}
                  moveSection={props.moveSection}
                  deleteSection={props.deleteSection}
                  duplicateSection={props.duplicateSection}
                  addSection={props.addSection}
                  onExport={props.onExport}
                  onSave={props.onSaveLocal}
                  dirty={props.dirty}
                  onRefine={props.onRefine}
                  refining={props.refining}
                />
              ) : (
                <VersionPanel
                  user={props.user}
                  projectId={props.projectId}
                  versions={props.versions}
                  loading={props.versionsLoading}
                  restoringId={props.restoringId}
                  onSignIn={props.onSignIn}
                  onSaveCloud={props.onSaveCloud}
                  onRestore={props.onRestoreVersion}
                  onRefresh={props.onRefreshVersions}
                  onSaveSnapshot={props.onSaveSnapshot}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
