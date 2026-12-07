import { useState } from 'react'
import { Copy, Loader2, Plus, Sparkles, Trash2 } from 'lucide-react'
import type { Item, Schema, Section, SectionType } from '../types'

const SECTION_TYPES: SectionType[] = [
  'hero',
  'features',
  'stats',
  'pricing',
  'testimonial',
  'faq',
  'form',
  'gallery',
  'cta',
]

const ACCENTS = ['#ffb224', '#ff5c35', '#8b7bff', '#35d0ba', '#ff4d8d', '#7cc4ff', '#c6f24e', '#f2efe4']

function Field({
  label,
  value,
  onChange,
  multiline,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  multiline?: boolean
}) {
  const base =
    'w-full rounded border border-white/10 bg-black/30 px-3 py-2 text-[13px] text-paper outline-none transition placeholder:text-white/25 focus:border-accent/60 focus:ring-1 focus:ring-accent/30'
  return (
    <label className="block">
      <span className="mb-1 block font-mono text-[10px] uppercase tracking-[0.14em] text-white/40">
        {label}
      </span>
      {multiline ? (
        <textarea rows={2} className={base} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className={base} value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  )
}

interface Props {
  schema: Schema
  selectedId: string | null
  onSelect: (id: string) => void
  updateProject: (patch: Partial<Schema>) => void
  updateSection: (id: string, patch: Partial<Section>) => void
  updateItem: (sectionId: string, itemId: string, patch: { title?: string; text?: string }) => void
  moveSection: (id: string, dir: -1 | 1) => void
  deleteSection: (id: string) => void
  duplicateSection: (id: string) => void
  addSection: (type: SectionType) => void
  onExport: () => void
  onSave: () => void
  dirty: boolean
  onRefine: (instruction: string) => void
  refining: boolean
}

export default function Inspector({
  schema,
  selectedId,
  onSelect,
  updateProject,
  updateSection,
  updateItem,
  moveSection,
  deleteSection,
  duplicateSection,
  addSection,
  onExport,
  onSave,
  dirty,
  onRefine,
  refining,
}: Props) {
  const section = schema.sections.find((s) => s.id === selectedId) || null
  const idx = section ? schema.sections.findIndex((s) => s.id === section.id) : -1
  const [instruction, setInstruction] = useState('Make the copy sharper and more specific')
  const [showRefine, setShowRefine] = useState(false)

  const patchItems = (items: Item[]) => {
    if (section) updateSection(section.id, { items })
  }

  const addItem = () => {
    if (!section) return
    const items = section.items ? [...section.items] : []
    items.push({ id: `i${items.length}_${Math.random().toString(36).slice(2, 5)}`, title: 'New item', text: '' })
    patchItems(items)
  }

  return (
    <aside className="flex h-full flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">Inspector</div>
          <div className="text-[13px] text-white/50">
            {section ? `Editing · ${section.type}` : 'Select a section'}
          </div>
        </div>
        <div className="flex gap-1.5">
          <button
            onClick={onSave}
            className="rounded border border-white/10 px-2.5 py-1.5 text-[11px] text-white/70 transition hover:border-white/25 hover:text-white"
          >
            Save
          </button>
          <button
            onClick={onExport}
            className="rounded bg-accent px-2.5 py-1.5 text-[11px] font-semibold text-black transition hover:brightness-110"
          >
            Export
          </button>
        </div>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-4">
        {/* Theme */}
        <div className="space-y-3 rounded-lg border border-white/10 bg-white/[0.02] p-3">
          <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">Theme</div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] text-white/60">Accent</span>
            <div className="flex items-center gap-1.5">
              {ACCENTS.map((c) => (
                <button
                  key={c}
                  aria-label={`accent ${c}`}
                  onClick={() => updateProject({ theme: { ...schema.theme, accent: c } })}
                  className={`h-5 w-5 rounded-full border transition ${
                    schema.theme.accent.toLowerCase() === c ? 'scale-110 border-white' : 'border-white/20'
                  }`}
                  style={{ background: c }}
                />
              ))}
              <input
                type="color"
                value={schema.theme.accent}
                onChange={(e) => updateProject({ theme: { ...schema.theme, accent: e.target.value } })}
                className="h-5 w-6 cursor-pointer rounded border border-white/20 bg-transparent"
                title="Custom accent"
              />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[12px] text-white/60">Mode</span>
            <div className="flex overflow-hidden rounded border border-white/10">
              {(['dark', 'light'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => updateProject({ theme: { ...schema.theme, mode: m } })}
                  className={`px-3 py-1 text-[11px] capitalize transition ${
                    schema.theme.mode === m ? 'bg-white/15 text-white' : 'text-white/40 hover:text-white/70'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Project */}
        <div className="space-y-3">
          <Field label="Project name" value={schema.title} onChange={(v) => updateProject({ title: v })} />
          <Field label="Tagline" value={schema.tagline} onChange={(v) => updateProject({ tagline: v })} multiline />
        </div>

        <div className="h-px bg-white/10" />

        {/* Section editor */}
        {section ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="rounded bg-accent/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent">
                {section.type}
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => moveSection(section.id, -1)}
                  disabled={idx <= 0}
                  className="rounded border border-white/10 px-2 py-1 text-[11px] text-white/60 transition hover:text-white disabled:opacity-25"
                  title="Move up"
                >
                  ↑
                </button>
                <button
                  onClick={() => moveSection(section.id, 1)}
                  disabled={idx >= schema.sections.length - 1}
                  className="rounded border border-white/10 px-2 py-1 text-[11px] text-white/60 transition hover:text-white disabled:opacity-25"
                  title="Move down"
                >
                  ↓
                </button>
                <button
                  onClick={() => duplicateSection(section.id)}
                  className="rounded border border-white/10 px-2 py-1 text-[11px] text-white/60 transition hover:text-white"
                  title="Duplicate section"
                >
                  <Copy size={11} />
                </button>
                <button
                  onClick={() => deleteSection(section.id)}
                  disabled={schema.sections.length <= 1}
                  className="rounded border border-white/10 px-2 py-1 text-[11px] text-white/60 transition hover:border-red-500/40 hover:text-red-400 disabled:opacity-25"
                  title="Delete section"
                >
                  <Trash2 size={11} />
                </button>
              </div>
            </div>

            <Field
              label="Eyebrow"
              value={section.eyebrow || ''}
              onChange={(v) => updateSection(section.id, { eyebrow: v || undefined })}
            />
            <Field
              label="Heading"
              value={section.heading}
              onChange={(v) => updateSection(section.id, { heading: v })}
              multiline
            />
            <Field
              label="Subheading"
              value={section.subheading || ''}
              onChange={(v) => updateSection(section.id, { subheading: v || undefined })}
              multiline
            />

            {section.type !== 'form' && (
              <Field
                label="Button label"
                value={section.cta?.label || ''}
                onChange={(v) => updateSection(section.id, { cta: v ? { label: v } : undefined })}
              />
            )}

            {/* AI rewrite */}
            <div className="rounded-lg border border-accent/25 bg-accent/[0.05] p-3">
              <button
                onClick={() => setShowRefine((v) => !v)}
                className="flex w-full items-center gap-2 text-left text-[12px] font-medium text-accent"
              >
                <Sparkles size={13} /> Rewrite this section with AI
              </button>
              {showRefine && (
                <div className="mt-2 space-y-2">
                  <input
                    value={instruction}
                    onChange={(e) => setInstruction(e.target.value)}
                    className="w-full rounded border border-white/10 bg-black/30 px-2.5 py-2 text-[12px] text-paper outline-none focus:border-accent/60"
                    placeholder="e.g. make it warmer and more premium"
                  />
                  <button
                    onClick={() => onRefine(instruction)}
                    disabled={refining}
                    className="flex w-full items-center justify-center gap-2 rounded bg-accent py-1.5 text-[11px] font-semibold text-black transition hover:brightness-110 disabled:opacity-50"
                  >
                    {refining && <Loader2 size={11} className="animate-spin" />}
                    {refining ? 'Rewriting…' : 'Rewrite section'}
                  </button>
                </div>
              )}
            </div>

            {section.items && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">
                    Items
                  </div>
                  <button
                    onClick={addItem}
                    className="flex items-center gap-1 rounded border border-white/10 px-1.5 py-0.5 text-[10px] text-white/50 transition hover:text-accent"
                  >
                    <Plus size={10} /> Add
                  </button>
                </div>
                {section.items.length === 0 && (
                  <p className="rounded border border-dashed border-white/10 p-2 text-center text-[11px] text-white/30">
                    No items — add the first one.
                  </p>
                )}
                {section.items.map((it) => (
                  <div key={it.id} className="space-y-1.5 rounded border border-white/10 bg-black/20 p-2">
                    <div className="flex items-center gap-1">
                      <input
                        className="w-full rounded bg-transparent px-1 py-0.5 text-[12px] font-medium text-paper outline-none focus:bg-white/5"
                        value={it.title}
                        onChange={(e) => updateItem(section.id, it.id, { title: e.target.value })}
                        placeholder="Title"
                      />
                      <button
                        onClick={() => patchItems((section.items || []).filter((x) => x.id !== it.id))}
                        className="shrink-0 rounded p-1 text-white/25 transition hover:text-red-400"
                        title="Remove item"
                      >
                        <Trash2 size={10} />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      className="w-full resize-none rounded bg-transparent px-1 py-0.5 text-[12px] text-white/60 outline-none focus:bg-white/5"
                      value={it.text}
                      onChange={(e) => updateItem(section.id, it.id, { text: e.target.value })}
                      placeholder="Description"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-white/10 p-4 text-center text-[12px] text-white/40">
            Click a section on the canvas, or pick one from the layers panel to edit it.
          </div>
        )}

        <div className="h-px bg-white/10" />

        {/* Add section */}
        <div>
          <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">
            Add section
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {SECTION_TYPES.map((t) => (
              <button
                key={t}
                onClick={() => addSection(t)}
                className="rounded border border-white/10 py-1.5 text-[11px] capitalize text-white/55 transition hover:border-accent/40 hover:text-accent"
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="h-px bg-white/10" />

        {/* Jump list */}
        <div>
          <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">
            Sections
          </div>
          <div className="space-y-0.5">
            {schema.sections.map((s) => (
              <button
                key={s.id}
                onClick={() => onSelect(s.id)}
                className={`flex w-full items-center gap-2 rounded px-2 py-1 text-left text-[11px] transition ${
                  s.id === selectedId ? 'bg-white/[0.06] text-white' : 'text-white/45 hover:text-white/80'
                }`}
              >
                <span className="font-mono text-[9px] uppercase text-white/25">{s.type}</span>
                <span className="truncate">{s.heading}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 px-4 py-2 text-[10px] text-white/35">
        {dirty ? 'Unsaved changes' : 'All changes saved'} · double-click text to edit inline
      </div>
    </aside>
  )
}
