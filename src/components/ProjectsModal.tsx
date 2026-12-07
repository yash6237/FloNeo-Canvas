import { CloudOff, ExternalLink, Loader2, Trash2 } from 'lucide-react'
import Modal from './Modal'
import type { CloudProject, CloudUser } from '../types'

interface Props {
  open: boolean
  onClose: () => void
  user: CloudUser | null
  projects: CloudProject[]
  loading: boolean
  onSignIn: () => void
  onRefresh: () => void
  onOpen: (id: string) => void
  onDelete: (id: string) => void
}

export default function ProjectsModal({
  open,
  onClose,
  user,
  projects,
  loading,
  onSignIn,
  onRefresh,
  onOpen,
  onDelete,
}: Props) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      width="max-w-xl"
      title="Cloud workspace"
      subtitle="Projects saved to your account, with history and publish links."
    >
      {!user ? (
        <div className="flex flex-col items-center gap-4 py-6 text-center">
          <CloudOff size={24} className="text-white/25" />
          <p className="max-w-xs text-[13px] leading-relaxed text-white/50">
            Sign in to keep projects across browsers, browse version history and publish public
            links.
          </p>
          <button
            onClick={onSignIn}
            className="rounded-lg bg-accent px-4 py-2 text-[12px] font-semibold text-black"
          >
            Sign in
          </button>
        </div>
      ) : (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/35">
              {projects.length} project{projects.length === 1 ? '' : 's'}
            </span>
            <button
              onClick={onRefresh}
              className="rounded border border-white/10 px-2 py-1 text-[10px] text-white/55 transition hover:text-white"
            >
              Refresh
            </button>
          </div>

          {loading && (
            <div className="flex items-center justify-center gap-2 py-10 text-[12px] text-white/40">
              <Loader2 size={15} className="animate-spin" /> Loading projects
            </div>
          )}

          {!loading && projects.length === 0 && (
            <p className="rounded-lg border border-dashed border-white/10 p-6 text-center text-[12px] text-white/35">
              No cloud projects yet — save the current build and it will appear here.
            </p>
          )}

          <div className="space-y-1.5">
            {projects.map((p) => (
              <div
                key={p.id}
                className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2.5 transition hover:border-white/20"
              >
                <span
                  className="h-8 w-8 shrink-0 rounded"
                  style={{
                    background: `linear-gradient(135deg, ${p.schema?.theme?.accent || '#ffb224'}cc, #16161a)`,
                  }}
                />
                <button onClick={() => onOpen(p.id)} className="min-w-0 flex-1 text-left">
                  <div className="truncate text-[13px] font-medium text-white/85">{p.name}</div>
                  <div className="truncate font-mono text-[10px] text-white/30">
                    {p.schema?.sections?.length || 0} sections · {p.provider}
                    {p.publish ? ` · /p/${p.publish.slug}` : ''}
                  </div>
                </button>
                {p.publish && (
                  <a
                    href={`/p/${p.publish.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    title="Open published page"
                    className="rounded border border-white/10 p-1.5 text-white/45 transition hover:text-accent"
                  >
                    <ExternalLink size={12} />
                  </a>
                )}
                <button
                  onClick={() => onDelete(p.id)}
                  title="Delete project"
                  className="rounded border border-white/10 p-1.5 text-white/35 transition hover:border-red-500/40 hover:text-red-400"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </Modal>
  )
}
