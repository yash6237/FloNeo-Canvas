import { useEffect, useMemo, useRef, useState, type ComponentType } from 'react'
import { CornerDownLeft, Search } from 'lucide-react'

export interface Command {
  id: string
  label: string
  hint?: string
  icon?: ComponentType<{ size?: number; className?: string }>
  run: () => void
}

interface Props {
  open: boolean
  onClose: () => void
  commands: Command[]
}

export default function CommandPalette({ open, onClose, commands }: Props) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return commands
    return commands.filter((c) => `${c.label} ${c.hint || ''}`.toLowerCase().includes(q))
  }, [commands, query])

  useEffect(() => {
    if (open) {
      setQuery('')
      setActive(0)
      requestAnimationFrame(() => inputRef.current?.focus())
    }
  }, [open])

  useEffect(() => {
    setActive(0)
  }, [query])

  if (!open) return null

  const run = (i: number) => {
    const cmd = filtered[i]
    if (!cmd) return
    onClose()
    cmd.run()
  }

  return (
    <div className="fixed inset-0 z-[130] flex items-start justify-center p-4 pt-[18vh]">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative w-full max-w-lg overflow-hidden rounded-xl border border-white/12 bg-[#0e0e11] shadow-2xl"
      >
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
          <Search size={15} className="text-white/35" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setActive((a) => Math.min(a + 1, filtered.length - 1))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setActive((a) => Math.max(a - 1, 0))
              } else if (e.key === 'Enter') {
                e.preventDefault()
                run(active)
              } else if (e.key === 'Escape') {
                onClose()
              }
            }}
            placeholder="Type a command…"
            className="w-full bg-transparent text-[14px] text-paper outline-none placeholder:text-white/25"
          />
          <kbd className="rounded border border-white/10 px-1.5 py-0.5 font-mono text-[9px] text-white/30">
            esc
          </kbd>
        </div>

        <div className="max-h-[46vh] overflow-y-auto p-1.5">
          {filtered.length === 0 && (
            <p className="p-4 text-center text-[12px] text-white/35">No matching command.</p>
          )}
          {filtered.map((c, i) => (
            <button
              key={c.id}
              onMouseEnter={() => setActive(i)}
              onClick={() => run(i)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition ${
                i === active ? 'bg-white/[0.07]' : 'hover:bg-white/[0.04]'
              }`}
            >
              {c.icon && <c.icon size={14} className="text-accent" />}
              <span className="flex-1 text-[13px] text-white/85">{c.label}</span>
              {c.hint && (
                <span className="font-mono text-[9px] uppercase tracking-wider text-white/25">
                  {c.hint}
                </span>
              )}
              {i === active && <CornerDownLeft size={12} className="text-white/30" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
