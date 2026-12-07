import { useEffect, useState } from 'react'
import { Github, ArrowUpRight } from 'lucide-react'

interface Props {
  online: boolean | null
}

const links = [
  { href: '#loop', label: 'Loop' },
  { href: '#studio', label: 'Studio' },
  { href: '#models', label: 'Models' },
  { href: '#about', label: 'About' },
]

export default function Nav({ online }: Props) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled ? 'border-b border-white/10 bg-[#08080a]/80 backdrop-blur-xl' : 'border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1500px] items-center justify-between px-4 sm:px-6">
        <a href="#top" className="flex items-center gap-2.5">
          <span className="relative flex h-7 w-7 items-center justify-center">
            <span className="absolute inset-0 rounded-[7px] border border-accent/50" />
            <span className="absolute inset-[5px] rounded-[3px] bg-accent" />
          </span>
          <span className="font-display text-[15px] font-semibold tracking-tight">
            Canvas<span className="text-accent">.</span>
          </span>
          <span className="ml-1 hidden rounded border border-white/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-white/35 sm:block">
            LTNC demo
          </span>
        </a>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded px-3 py-2 text-[13px] text-white/55 transition hover:text-white"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 sm:flex">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                online === null ? 'bg-white/30' : online ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            <span className="font-mono text-[10px] uppercase tracking-wider text-white/40">
              {online === null ? 'checking' : online ? 'api live' : 'offline'}
            </span>
          </span>
          <a
            href="https://github.com/yash6237"
            target="_blank"
            rel="noreferrer"
            className="flex h-8 w-8 items-center justify-center rounded border border-white/10 text-white/50 transition hover:text-white"
            title="GitHub"
          >
            <Github size={14} />
          </a>
          <a
            href="#compose"
            className="flex h-8 items-center gap-1 rounded bg-paper px-3 text-[12px] font-semibold text-black transition hover:bg-white"
          >
            Start building <ArrowUpRight size={13} />
          </a>
        </div>
      </div>
    </header>
  )
}
