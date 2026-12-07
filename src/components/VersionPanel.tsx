import { CloudOff, History, Loader2, RotateCcw, Save } from 'lucide-react'
import type { CloudUser, CloudVersion } from '../types'

interface Props {
  user: CloudUser | null
  projectId: string | null
  versions: CloudVersion[]
  loading: boolean
  restoringId: string | null
  onSignIn: () => void
  onSaveCloud: () => void
  onRestore: (versionId: string) => void
  onRefresh: () => void
  onSaveSnapshot: () => void
}

function when(iso: string) {
  const date = new Date(iso)
  const diff = Date.now() - date.getTime()
  const mins = Math.round(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.round(mins / 60)
  if (hours < 24) return `${hours}h ago`
  return date.toLocaleDateString(undefined, { day: '2-digit', month: 'short' })
}

export default function VersionPanel({
  user,
  projectId,
  versions,
  loading,
  restoringId,
  onSignIn,
  onSaveCloud,
  onRestore,
  onRefresh,
  onSaveSnapshot,
}: Props) {
  if (!user) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
        <CloudOff size={22} className="text-white/25" />
        <div>
          <p className="text-[13px] font-medium text-white/70">Version history needs an account</p>
          <p className="mt-1 text-[12px] leading-relaxed text-white/40">
            Every save becomes a snapshot you can restore. Free, and your builds stay yours.
          </p>
        </div>
        <button
          onClick={onSignIn}
          className="rounded-lg bg-accent px-4 py-2 text-[12px] font-semibold text-black transition hover:brightness-110"
        >
          Sign in
        </button>
      </div>
    )
  }

  if (!projectId) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
        <History size={22} className="text-white/25" />
        <div>
          <p className="text-[13px] font-medium text-white/70">Nothing saved to the cloud yet</p>
          <p className="mt-1 text-[12px] leading-relaxed text-white/40">
            Save this build once and every change after that becomes a restore point.
          </p>
        </div>
        <button
          onClick={onSaveCloud}
          className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-[12px] font-semibold text-black transition hover:brightness-110"
        >
          <Save size={13} /> Save to cloud
        </button>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">History</div>
          <div className="text-[11px] text-white/40">{versions.length} snapshots</div>
        </div>
        <div className="flex gap-1">
          <button
            onClick={onSaveSnapshot}
            className="rounded border border-white/10 px-2 py-1 text-[10px] text-white/60 transition hover:text-white"
          >
            Snapshot
          </button>
          <button
            onClick={onRefresh}
            className="rounded border border-white/10 px-2 py-1 text-[10px] text-white/60 transition hover:text-white"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {loading && (
          <div className="flex items-center justify-center gap-2 py-8 text-[12px] text-white/40">
            <Loader2 size={14} className="animate-spin" /> Loading history
          </div>
        )}
        {!loading && versions.length === 0 && (
          <p className="p-4 text-center text-[12px] text-white/35">No snapshots yet.</p>
        )}
        {versions.map((v, i) => (
          <div
            key={v.id}
            className="group mb-1 flex items-center gap-2 rounded px-2 py-2 transition hover:bg-white/[0.04]"
          >
            <span className="relative flex h-6 w-4 items-center justify-center">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  i === 0 ? 'bg-accent' : 'bg-white/25'
                }`}
              />
              {i < versions.length - 1 && (
                <span className="absolute top-4 h-4 w-px bg-white/10" aria-hidden />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[12px] capitalize text-white/75">{v.label}</div>
              <div className="font-mono text-[9px] uppercase tracking-wider text-white/30">
                {when(v.createdAt)} · {v.provider}
              </div>
            </div>
            <button
              onClick={() => onRestore(v.id)}
              disabled={restoringId === v.id}
              title="Restore this snapshot"
              className="flex items-center gap-1 rounded border border-white/10 px-1.5 py-1 text-[10px] text-white/50 opacity-0 transition hover:border-accent/40 hover:text-accent group-hover:opacity-100 disabled:opacity-40"
            >
              {restoringId === v.id ? (
                <Loader2 size={10} className="animate-spin" />
              ) : (
                <RotateCcw size={10} />
              )}
            </button>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10 px-4 py-2 text-[10px] text-white/30">
        Restoring creates a new snapshot — nothing is lost.
      </div>
    </div>
  )
}
