import { useRef, useState } from 'react'
import { ArrowDown, ArrowUp, Copy, GripVertical, Trash2 } from 'lucide-react'
import type { Section } from '../types'

interface EditableProps {
  value: string
  onChange: (v: string) => void
  className?: string
  onFocusSection?: () => void
  placeholder?: string
}

function Editable({ value, onChange, className, onFocusSection, placeholder }: EditableProps) {
  const [editing, setEditing] = useState(false)
  const ref = useRef<HTMLSpanElement>(null)

  return (
    <span
      ref={ref}
      className={`${className || ''} cursor-text rounded-[3px] outline-none transition ${
        editing ? 'ring-2 ring-[var(--accent)]' : 'hover:ring-1 hover:ring-white/25'
      }`}
      contentEditable={editing}
      suppressContentEditableWarning
      spellCheck={false}
      data-placeholder={placeholder}
      onClick={(e) => {
        e.stopPropagation()
        onFocusSection?.()
      }}
      onDoubleClick={(e) => {
        e.stopPropagation()
        onFocusSection?.()
        setEditing(true)
        requestAnimationFrame(() => {
          const el = ref.current
          if (!el) return
          el.focus()
          const range = document.createRange()
          range.selectNodeContents(el)
          const sel = window.getSelection()
          sel?.removeAllRanges()
          sel?.addRange(range)
        })
      }}
      onBlur={() => {
        const text = ref.current?.textContent?.trim() || ''
        setEditing(false)
        if (text !== value) onChange(text)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault()
          ;(e.target as HTMLElement).blur()
        }
        if (e.key === 'Escape') {
          if (ref.current) ref.current.textContent = value
          ;(e.target as HTMLElement).blur()
        }
      }}
    >
      {value || placeholder || ''}
    </span>
  )
}

interface Props {
  section: Section
  accent: string
  mode: 'dark' | 'light'
  selected: boolean
  index: number
  total: number
  onSelect: () => void
  update: (patch: Partial<Section>) => void
  updateItem: (itemId: string, patch: { title?: string; text?: string }) => void
  onMove: (dir: -1 | 1) => void
  onDuplicate: () => void
  onDelete: () => void
}

export default function SectionRenderer({
  section,
  accent,
  mode,
  selected,
  index,
  total,
  onSelect,
  update,
  updateItem,
  onMove,
  onDuplicate,
  onDelete,
}: Props) {
  const dark = mode === 'dark'
  const text = dark ? '#f6f4ef' : '#141414'
  const muted = dark ? 'rgba(255,255,255,0.56)' : 'rgba(0,0,0,0.56)'
  const card = dark ? 'rgba(255,255,255,0.04)' : '#ffffff'
  const border = dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'
  const btnText = '#141414'

  const ring = selected ? { outline: `2px solid ${accent}`, outlineOffset: -2 } : undefined

  const Eyebrow = section.eyebrow !== undefined && (
    <div className="mb-3 font-mono text-[11px] uppercase tracking-[0.2em]" style={{ color: accent }}>
      <Editable value={section.eyebrow} onChange={(v) => update({ eyebrow: v })} onFocusSection={onSelect} />
    </div>
  )

  const Heading = (
    <h2
      className="font-display font-semibold leading-[1.05] tracking-tight"
      style={{
        color: text,
        fontSize: section.type === 'hero' ? 'clamp(2rem,5vw,3.4rem)' : 'clamp(1.5rem,3vw,2.2rem)',
      }}
    >
      <Editable value={section.heading} onChange={(v) => update({ heading: v })} onFocusSection={onSelect} />
    </h2>
  )

  const Sub = section.subheading !== undefined && (
    <p className="mt-3 max-w-[52ch] text-[15px] leading-relaxed" style={{ color: muted }}>
      <Editable value={section.subheading} onChange={(v) => update({ subheading: v })} onFocusSection={onSelect} />
    </p>
  )

  const Cta = section.cta && (
    <button
      type="button"
      className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold transition hover:brightness-110"
      style={{ background: accent, color: btnText, borderRadius: 6 }}
      onClick={(e) => e.stopPropagation()}
    >
      <Editable value={section.cta.label} onChange={(v) => update({ cta: { label: v } })} onFocusSection={onSelect} />
      <span aria-hidden>→</span>
    </button>
  )

  const index2 = (i: number) => String(i + 1).padStart(2, '0')

  const body = (() => {
    switch (section.type) {
      case 'hero':
        return (
          <div className="py-14">
            {Eyebrow}
            {Heading}
            {Sub}
            <div className="mt-2">{Cta}</div>
          </div>
        )
      case 'stats':
        return (
          <div className="py-12">
            {Heading}
            <div className="mt-7 grid grid-cols-2 gap-5 sm:grid-cols-4">
              {section.items?.map((it) => (
                <div key={it.id}>
                  <div className="font-display text-3xl font-semibold" style={{ color: accent }}>
                    <Editable value={it.title} onChange={(v) => updateItem(it.id, { title: v })} onFocusSection={onSelect} />
                  </div>
                  <div className="mt-1 text-[13px] leading-snug" style={{ color: muted }}>
                    <Editable value={it.text} onChange={(v) => updateItem(it.id, { text: v })} onFocusSection={onSelect} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      case 'faq':
        return (
          <div className="py-12">
            {Eyebrow}
            {Heading}
            <div className="mt-6">
              {section.items?.map((it) => (
                <div key={it.id} className="py-4" style={{ borderTop: `1px solid ${border}` }}>
                  <div className="text-[15px] font-medium" style={{ color: text }}>
                    <Editable value={it.title} onChange={(v) => updateItem(it.id, { title: v })} onFocusSection={onSelect} />
                  </div>
                  <div className="mt-1 text-sm" style={{ color: muted }}>
                    <Editable value={it.text} onChange={(v) => updateItem(it.id, { text: v })} onFocusSection={onSelect} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      case 'testimonial':
        return (
          <div className="py-12">
            {Eyebrow}
            {Heading}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {section.items?.map((it) => (
                <figure key={it.id} className="p-5" style={{ background: card, border: `1px solid ${border}`, borderRadius: 10 }}>
                  <div className="text-2xl leading-none" style={{ color: accent }}>“</div>
                  <blockquote className="mt-2 text-[15px] leading-relaxed" style={{ color: text }}>
                    <Editable value={it.text} onChange={(v) => updateItem(it.id, { text: v })} onFocusSection={onSelect} />
                  </blockquote>
                  <figcaption className="mt-3 font-mono text-[11px] uppercase tracking-wider" style={{ color: muted }}>
                    <Editable value={it.title} onChange={(v) => updateItem(it.id, { title: v })} onFocusSection={onSelect} />
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        )
      case 'pricing':
        return (
          <div className="py-12">
            {Eyebrow}
            {Heading}
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {section.items?.map((it, idx) => (
                <div
                  key={it.id}
                  className="p-5"
                  style={{
                    background: idx === 1 ? accent : card,
                    color: idx === 1 ? btnText : text,
                    border: `1px solid ${idx === 1 ? accent : border}`,
                    borderRadius: 10,
                  }}
                >
                  <div className="font-display text-lg font-semibold">
                    <Editable value={it.title} onChange={(v) => updateItem(it.id, { title: v })} onFocusSection={onSelect} />
                  </div>
                  <div className="mt-2 text-[13px] leading-relaxed" style={{ color: idx === 1 ? 'rgba(0,0,0,0.7)' : muted }}>
                    <Editable value={it.text} onChange={(v) => updateItem(it.id, { text: v })} onFocusSection={onSelect} />
                  </div>
                  <div className="mt-4 text-xs font-semibold">Choose plan →</div>
                </div>
              ))}
            </div>
          </div>
        )
      case 'gallery':
        return (
          <div className="py-12">
            {Eyebrow}
            {Heading}
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {section.items?.map((it, idx) => (
                <div key={it.id} className="overflow-hidden" style={{ border: `1px solid ${border}`, borderRadius: 10 }}>
                  <div
                    className="h-32 w-full"
                    style={{
                      background: `linear-gradient(${135 + idx * 25}deg, ${accent}bb, ${dark ? '#16161a' : '#e9e4d8'})`,
                    }}
                  />
                  <div className="p-4" style={{ background: card }}>
                    <div className="text-sm font-semibold" style={{ color: text }}>
                      <Editable value={it.title} onChange={(v) => updateItem(it.id, { title: v })} onFocusSection={onSelect} />
                    </div>
                    <div className="mt-1 text-[13px]" style={{ color: muted }}>
                      <Editable value={it.text} onChange={(v) => updateItem(it.id, { text: v })} onFocusSection={onSelect} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      case 'form':
        return (
          <div className="mx-auto max-w-[560px] py-14 text-center">
            {Eyebrow}
            {Heading}
            {Sub}
            <div className="mt-7 flex flex-col gap-3">
              <div className="grid gap-3 sm:grid-cols-2">
                {['Your name', 'Email address'].map((p) => (
                  <div
                    key={p}
                    className="h-11 px-3 text-left text-sm leading-[2.6]"
                    style={{ background: card, border: `1px solid ${border}`, borderRadius: 6, color: muted }}
                  >
                    {p}
                  </div>
                ))}
              </div>
              <div
                className="h-24 px-3 pt-2 text-left text-sm"
                style={{ background: card, border: `1px solid ${border}`, borderRadius: 6, color: muted }}
              >
                What do you need?
              </div>
              <button
                type="button"
                className="mt-1 h-11 text-sm font-semibold"
                style={{ background: accent, color: btnText, borderRadius: 6 }}
                onClick={(e) => e.stopPropagation()}
              >
                {section.cta?.label || 'Send'}
              </button>
            </div>
          </div>
        )
      case 'cta':
        return (
          <div className="py-16 text-center">
            {Eyebrow}
            {Heading}
            {Sub}
            <div className="mt-2 flex justify-center">{Cta}</div>
          </div>
        )
      default:
        return (
          <div className="py-12">
            {Eyebrow}
            {Heading}
            {Sub}
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {section.items?.map((it, idx) => (
                <div key={it.id} className="p-5" style={{ background: card, border: `1px solid ${border}`, borderRadius: 10 }}>
                  <div className="font-mono text-[11px]" style={{ color: accent }}>{index2(idx)}</div>
                  <div className="mt-2 text-[15px] font-semibold" style={{ color: text }}>
                    <Editable value={it.title} onChange={(v) => updateItem(it.id, { title: v })} onFocusSection={onSelect} />
                  </div>
                  <div className="mt-1 text-[13px] leading-relaxed" style={{ color: muted }}>
                    <Editable value={it.text} onChange={(v) => updateItem(it.id, { text: v })} onFocusSection={onSelect} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
    }
  })()

  return (
    <section
      onClick={onSelect}
      className="group relative cursor-pointer px-6 transition sm:px-10"
      style={{ ...ring }}
      data-section={section.id}
    >
      <div className="mx-auto max-w-[900px]">{body}</div>

      {/* hover toolbar */}
      <div className="absolute right-3 top-3 flex items-center gap-1 opacity-0 transition group-hover:opacity-100">
        <span className="mr-1 flex items-center gap-1 rounded bg-black/60 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-white/45">
          <GripVertical size={9} /> {section.type}
        </span>
        {[
          { icon: ArrowUp, label: 'Move up', onClick: () => onMove(-1), disabled: index === 0 },
          { icon: ArrowDown, label: 'Move down', onClick: () => onMove(1), disabled: index === total - 1 },
          { icon: Copy, label: 'Duplicate', onClick: onDuplicate, disabled: false },
          { icon: Trash2, label: 'Delete', onClick: onDelete, disabled: total <= 1 },
        ].map(({ icon: Icon, label, onClick, disabled }) => (
          <button
            key={label}
            type="button"
            title={label}
            aria-label={label}
            disabled={disabled}
            onClick={(e) => {
              e.stopPropagation()
              onClick()
            }}
            className="grid h-6 w-6 place-items-center rounded border border-white/15 bg-black/60 text-white/60 backdrop-blur transition hover:text-white disabled:opacity-25"
          >
            <Icon size={11} />
          </button>
        ))}
      </div>
    </section>
  )
}
