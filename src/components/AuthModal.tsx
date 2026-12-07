import { useState } from 'react'
import { Loader2, Lock, Mail, User } from 'lucide-react'
import Modal from './Modal'
import { cloud } from '../lib/cloud'
import type { CloudUser } from '../types'

interface Props {
  open: boolean
  onClose: () => void
  onAuthed: (user: CloudUser) => void
}

const field =
  'w-full rounded-lg border border-white/10 bg-black/30 py-2.5 pl-9 pr-3 text-[13px] text-paper outline-none transition placeholder:text-white/25 focus:border-accent/60'

export default function AuthModal({ open, onClose, onAuthed }: Props) {
  const [mode, setMode] = useState<'login' | 'register'>('register')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const res =
        mode === 'register'
          ? await cloud.register({ name, email, password })
          : await cloud.login({ email, password })
      onAuthed(res.user)
      onClose()
      setName('')
      setPassword('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'register' ? 'Create your workspace' : 'Welcome back'}
      subtitle="Cloud projects, version history and public publish links."
    >
      <div className="mb-5 grid grid-cols-2 gap-1 rounded-lg border border-white/10 p-1">
        {(['register', 'login'] as const).map((m) => (
          <button
            key={m}
            data-testid={`auth-mode-${m}`}
            onClick={() => {
              setMode(m)
              setError(null)
            }}
            className={`rounded-md py-1.5 text-[12px] font-medium transition ${
              mode === m ? 'bg-white/10 text-white' : 'text-white/45 hover:text-white/75'
            }`}
          >
            {m === 'register' ? 'Sign up' : 'Sign in'}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="space-y-3">
        {mode === 'register' && (
          <label className="relative block">
            <User size={14} className="pointer-events-none absolute left-3 top-3 text-white/30" />
            <input
              className={field}
              data-testid="auth-name"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              required
            />
          </label>
        )}
        <label className="relative block">
          <Mail size={14} className="pointer-events-none absolute left-3 top-3 text-white/30" />
          <input
            className={field}
            data-testid="auth-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </label>
        <label className="relative block">
          <Lock size={14} className="pointer-events-none absolute left-3 top-3 text-white/30" />
          <input
            className={field}
            data-testid="auth-password"
            type="password"
            placeholder="Password (6+ characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
            required
            minLength={6}
          />
        </label>

        {error && (
          <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-[12px] text-red-200">
            {error}
          </p>
        )}

        <button
          type="submit"
          data-testid="auth-submit"
          disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent py-2.5 text-[13px] font-semibold text-black transition hover:brightness-110 disabled:opacity-50"
        >
          {busy && <Loader2 size={14} className="animate-spin" />}
          {mode === 'register' ? 'Create account' : 'Sign in'}
        </button>
      </form>

      <p className="mt-4 text-center text-[11px] leading-relaxed text-white/30">
        Password is hashed with scrypt and the session is an httpOnly cookie. Nothing is shared with
        third parties.
      </p>
    </Modal>
  )
}
