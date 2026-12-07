import { useEffect, useRef, useState } from 'react'
import { Sparkles, ArrowRight, ChevronDown, Cpu, Check } from 'lucide-react'
import type { ProviderInfo } from '../types'

interface Props {
  value: string
  onChange: (v: string) => void
  model: string
  setModel: (m: string) => void
  providers: ProviderInfo[]
  loading: boolean
  onGenerate: () => void
}

const EXAMPLES = [
  'A booking page for my yoga studio with classes and deposits',
  'A realtime analytics dashboard for a SaaS product',
  'A portfolio for a photographer with recent work',
  'A storefront for small-batch coffee with a newsletter',
  'A landing page for a hackathon with tickets and schedule',
]

export default function PromptBar({ value, onChange, model, setModel, providers, loading, onGenerate }: Props) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  const options = [
    { id: 'auto', label: 'Auto', sub: 'best available', configured: true },
    ...providers.map((p) => ({ id: p.id, label: p.label, sub: p.model, configured: p.configured })),
  ]
  const current = options.find((o) => o.id === model) || options[0]

  return (
    <div className="w-full">
      <div className="rounded-xl border border-white/12 bg-black/45 p-2 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex flex-1 items-center gap-2 px-2">
            <Sparkles size={16} className="shrink-0 text-accent" />
            <input
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !loading) onGenerate()
              }}
              placeholder="Describe the interface you want to build…"
              className="h-11 w-full bg-transparent text-[15px] text-paper outline-none placeholder:text-white/30"
              maxLength={600}
            />
          </div>

          <div className="flex items-center gap-2">
            {/* model selector */}
            <div ref={ref} className="relative">
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className="flex h-11 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 text-left transition hover:border-white/20"
              >
                <Cpu size={14} className="text-white/40" />
                <span className="hidden text-[12px] text-white/80 sm:block">{current.label}</span>
                <ChevronDown size={13} className={`text-white/30 transition ${open ? 'rotate-180' : ''}`} />
              </button>
              {open && (
                <div className="absolute bottom-[calc(100%+8px)] right-0 z-30 w-64 overflow-hidden rounded-lg border border-white/12 bg-[#121216] shadow-2xl">
                  <div className="border-b border-white/10 px-3 py-2 font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">
                    Model
                  </div>
                  {options.map((o) => (
                    <button
                      key={o.id}
                      onClick={() => {
                        setModel(o.id)
                        setOpen(false)
                      }}
                      className="flex w-full items-start gap-2 px-3 py-2 text-left transition hover:bg-white/5"
                    >
                      <span
                        className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${
                          o.configured ? 'bg-emerald-400' : 'bg-white/20'
                        }`}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[12px] text-white/85">
                          {o.label}
                          {!o.configured && o.id !== 'auto' ? ' · no key' : ''}
                        </span>
                        <span className="block truncate font-mono text-[9px] text-white/35">{o.sub}</span>
                      </span>
                      {model === o.id && <Check size={13} className="mt-0.5 text-accent" />}
                    </button>
                  ))}
                  <div className="border-t border-white/10 px-3 py-2 text-[10px] text-white/30">
                    Auto falls through every configured provider, then a local generator.
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={onGenerate}
              disabled={loading || value.trim().length < 3}
              className="group flex h-11 items-center gap-2 rounded-lg bg-accent px-4 text-[13px] font-semibold text-black transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loading ? 'Generating' : 'Generate'}
              <ArrowRight size={15} className="transition group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/30">Try</span>
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            onClick={() => onChange(ex)}
            className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-white/45 transition hover:border-accent/40 hover:text-accent"
          >
            {ex.length > 42 ? ex.slice(0, 40) + '…' : ex}
          </button>
        ))}
      </div>
    </div>
  )
}
