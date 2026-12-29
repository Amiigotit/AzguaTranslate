import { useEffect, useRef, useState, type FormEvent } from 'react'
import { LogOut, User, X } from 'lucide-react'
import { supabase } from '../lib/supabase'

const MESSAGES: Record<string, string> = {
  invalid_credentials: 'Email atau kata sandi salah.',
  user_already_exists: 'Email ini sudah terdaftar. Silakan masuk.',
  weak_password: 'Kata sandi terlalu lemah. Gunakan yang lebih panjang.',
  email_not_confirmed: 'Email belum dikonfirmasi. Periksa kotak masuk Anda.',
  over_request_rate_limit: 'Terlalu banyak percobaan. Tunggu sebentar.',
}

export default function Account() {
  const [email, setEmail] = useState<string | null>(null)
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user.email ?? null)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  if (!supabase) return <span className="text-sm whitespace-nowrap text-white/70">Mode tamu</span>
  const auth = supabase.auth

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const values = new FormData(form)
    const credentials = { email: String(values.get('email')), password: String(values.get('password')) }
    setBusy(true)
    setMessage('')
    try {
      const { data, error } =
        mode === 'login' ? await auth.signInWithPassword(credentials) : await auth.signUp(credentials)
      if (error) {
        setMessage(MESSAGES[error.code ?? ''] ?? `Gagal: ${error.message}`)
      } else if (!data.session) {
        setMessage('Periksa email Anda untuk mengonfirmasi akun, lalu masuk.')
      } else {
        form.reset()
        dialog.current?.close()
      }
    } catch {
      setMessage('Tidak bisa menghubungi server akun. Coba lagi.')
    } finally {
      setBusy(false)
    }
  }

  async function logout() {
    const { error } = await auth.signOut()
    if (error) alert('Gagal keluar. Coba lagi.')
  }

  if (email) {
    return (
      <div className="flex min-w-0 items-center gap-3">
        <span className="hidden truncate text-sm text-white/70 sm:block">{email}</span>
        <button onClick={logout} className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 font-semibold hover:bg-white/10">
          <LogOut className="size-4" /> Keluar
        </button>
      </div>
    )
  }

  const input = 'rounded-lg border border-ink/20 px-3 py-2 font-normal'

  return (
    <>
      <button
        onClick={() => {
          setMessage('')
          dialog.current?.showModal()
        }}
        className="flex items-center gap-2 rounded-lg px-3 py-2 font-semibold hover:bg-white/10"
      >
        <User className="size-4" /> Masuk
      </button>

      <dialog ref={dialog} className="m-auto w-[min(22rem,92vw)] rounded-2xl bg-card p-6 text-ink backdrop:bg-black/60">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">{mode === 'login' ? 'Masuk' : 'Daftar akun'}</h2>
          <button onClick={() => dialog.current?.close()} aria-label="Tutup" className="rounded-lg p-1 hover:bg-foam">
            <X className="size-5" />
          </button>
        </div>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Email
            <input name="email" type="email" required autoComplete="email" className={input} />
          </label>
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Kata sandi
            <input
              name="password"
              type="password"
              required
              minLength={6}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              className={input}
            />
          </label>
          {message && <p role="alert" className="text-sm text-red-700">{message}</p>}
          <button disabled={busy} className="rounded-xl bg-lagoon py-2.5 font-semibold text-white disabled:opacity-40">
            {busy ? 'Memproses...' : mode === 'login' ? 'Masuk' : 'Daftar'}
          </button>
        </form>
        <button
          onClick={() => {
            setMode(mode === 'login' ? 'register' : 'login')
            setMessage('')
          }}
          className="mt-4 text-sm font-semibold text-accent underline"
        >
          {mode === 'login' ? 'Belum punya akun? Daftar' : 'Sudah punya akun? Masuk'}
        </button>
      </dialog>
    </>
  )
}