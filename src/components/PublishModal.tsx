import { useState } from 'react'
import { Check, Copy, ExternalLink, Globe, Loader2, LogIn, Save } from 'lucide-react'
import Modal from './Modal'
import type { CloudUser } from '../types'

interface Props {
  open: boolean
  onClose: () => void
  user: CloudUser | null
  onSignIn: () => void
  projectId: string | null
  slug: string | null
  busy: boolean
  error: string | null
  onPublish: () => void
  onSaveCloud: () => void
}

export default function PublishModal({
  open,
  onClose,
  user,
  onSignIn,
  projectId,
  slug,
  busy,
  error,
  onPublish,
  onSaveCloud,
}: Props) {
  const [copied, setCopied] = useState(false)
  const link = slug ? `${window.location.origin}/p/${slug}` : ''

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* clipboard blocked */
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Publish this build"
      subtitle="A public link anyone can open — no login needed."
    >
      {!user ? (
        <div className="space-y-4">
          <p className="text-[13px] leading-relaxed text-white/55">
            Publishing needs a free Canvas account so builds can be stored, versioned and taken down
            later.
          </p>
          <button
            onClick={onSignIn}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent py-2.5 text-[13px] font-semibold text-black transition hover:brightness-110"
          >
            <LogIn size={14} /> Sign in to publish
          </button>
        </div>
      ) : !projectId ? (
        <div className="space-y-4">
          <p className="text-[13px] leading-relaxed text-white/55">
            Save the current build to your cloud workspace first, then publish it.
          </p>
          <button
            onClick={onSaveCloud}
            data-testid="publish-save-cloud"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent py-2.5 text-[13px] font-semibold text-black transition hover:brightness-110"
          >
            <Save size={14} /> Save to cloud
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {slug ? (
            <>
              <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-[12px] text-emerald-200">
                <Globe size={14} /> Published successfully
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-black/30 p-1.5 pl-3">
                <span className="min-w-0 flex-1 truncate font-mono text-[12px] text-white/70">
                  {link}
                </span>
                <button
                  onClick={copy}
                  className="flex shrink-0 items-center gap-1.5 rounded bg-white/10 px-2.5 py-1.5 text-[11px] text-white/80 transition hover:bg-white/15"
                >
                  {copied ? <Check size={12} /> : <Copy size={12} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <a
                  href={link}
                  target="_blank"
                  rel="noreferrer"
                  className="flex shrink-0 items-center gap-1.5 rounded bg-accent px-2.5 py-1.5 text-[11px] font-semibold text-black"
                >
                  Open <ExternalLink size={12} />
                </a>
              </div>
              <button
                onClick={onPublish}
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 py-2 text-[12px] text-white/70 transition hover:border-white/25 hover:text-white disabled:opacity-50"
              >
                {busy && <Loader2 size={13} className="animate-spin" />}
                Re-publish latest changes
              </button>
            </>
          ) : (
            <>
              <p className="text-[13px] leading-relaxed text-white/55">
                Your current canvas will be published at a stable link. Re-publishing updates the same
                link with your latest edits.
              </p>
              <button
                onClick={onPublish}
                disabled={busy}
                data-testid="publish-submit"
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent py-2.5 text-[13px] font-semibold text-black transition hover:brightness-110 disabled:opacity-50"
              >
                {busy ? <Loader2 size={14} className="animate-spin" /> : <Globe size={14} />}
                {busy ? 'Publishing…' : 'Publish build'}
              </button>
            </>
          )}
          {error && (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-[12px] text-red-200">
              {error}
            </p>
          )}
        </div>
      )}
    </Modal>
  )
}
