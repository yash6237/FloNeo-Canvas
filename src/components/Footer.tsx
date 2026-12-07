import { ArrowUpRight, Github, Linkedin, Mail } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#08080a]">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-30" />
      <div className="relative mx-auto max-w-[1500px] px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-7 w-7 items-center justify-center">
                <span className="absolute inset-0 rounded-[7px] border border-accent/50" />
                <span className="absolute inset-[5px] rounded-[3px] bg-accent" />
              </span>
              <span className="font-display text-[15px] font-semibold tracking-tight">
                Canvas<span className="text-accent">.</span>
              </span>
            </div>
            <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-white/45">
              Describe an interface in plain language, generate it, edit it directly on the canvas, and export what
              you own. A working demo of the describe → generate → edit → own loop.
            </p>
            <div className="mt-5 flex gap-2">
              {[
                { Icon: Github, href: 'https://github.com/yash6237', label: 'GitHub' },
                { Icon: Linkedin, href: 'https://linkedin.com/in/yashraut6237', label: 'LinkedIn' },
                { Icon: Mail, href: 'mailto:admin@floneo.co', label: 'Email' },
              ].map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex h-8 w-8 items-center justify-center rounded border border-white/10 text-white/45 transition hover:border-white/25 hover:text-white"
                >
                  <Icon size={14} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">Product</div>
            <ul className="mt-4 space-y-2.5 text-[13px] text-white/50">
              <li><a className="transition hover:text-white" href="#compose">Compose</a></li>
              <li><a className="transition hover:text-white" href="#studio">Studio</a></li>
              <li><a className="transition hover:text-white" href="#models">Models</a></li>
              <li><a className="transition hover:text-white" href="#loop">The loop</a></li>
            </ul>
          </div>

          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">Stack</div>
            <ul className="mt-4 space-y-2.5 text-[13px] text-white/50">
              <li>React 19 + TypeScript</li>
              <li>Vite + Tailwind</li>
              <li>Three.js / R3F</li>
              <li>Express + AI providers</li>
            </ul>
          </div>

          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">Context</div>
            <p className="mt-4 text-[13px] leading-relaxed text-white/50">
              Built as a working response to{' '}
              <a
                className="inline-flex items-center gap-0.5 text-accent transition hover:underline"
                href="https://floneo.co"
                target="_blank"
                rel="noreferrer"
              >
                FloNeo <ArrowUpRight size={11} />
              </a>{' '}
              and their LTNC app-builder mission.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-[11px] text-white/30 sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} Canvas — an independent demo. Not affiliated with FloNeo Technologies.</span>
          <span className="font-mono uppercase tracking-wider">describe → generate → edit → own</span>
        </div>
      </div>
    </footer>
  )
}
