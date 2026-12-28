import { useEffect, useRef, useState } from 'react'
import { createClient, type User } from '@supabase/supabase-js'
import { KeyRound, Mail } from 'lucide-react'
import { isChatGmailAddress } from '../utils/chat'
import { Modal } from './MediaViewer'

type Props = {
  account: User | null
  initialEmail: string
  close: () => void
  done: (email: string) => Promise<void>
}

// Verification must never replace the active Chat session.
function temporaryAuth() {
  return createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY, {
    auth: {
      persistSession: false, autoRefreshToken: false, detectSessionInUrl: false,
      storageKey: 'chat-password-' + crypto.randomUUID(),
    },
  }).auth
}

export function ChatPassword({ account, initialEmail, close, done }: Props) {
  const [email, setEmail] = useState(account?.email ?? initialEmail)
  const [requested, setRequested] = useState(false)
  const [code, setCode] = useState('')
  const [old, setOld] = useState('')
  const [next, setNext] = useState('')
  const [repeat, setRepeat] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const inFlight = useRef(false)
  const active = useRef(true)
  const [deadline, setDeadline] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const address = email.trim().toLowerCase()
  const recovery = !account
  const requestOnly = recovery && !requested

  useEffect(() => {
    active.current = true
    return () => { active.current = false }
  }, [])
  useEffect(() => {
    if (!deadline) return
    const tick = () => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
      setSeconds(left)
      if (!left) setDeadline(0)
    }
    tick()
    const timer = window.setInterval(tick, 1000)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [deadline])

  function wait() {
    setSeconds(60)
    setDeadline(Date.now() + 60000)
  }

  function dismiss() {
    if (!inFlight.current) close()
  }

  async function submit(request: boolean) {
    if (inFlight.current || (request && deadline > Date.now())) return
    setNotice('')
    setError('')
    setShow(false)
    if (!isChatGmailAddress(address)) return setError('Gunakan alamat Gmail yang terdaftar di Chat.')
    if (!request) {
      if (recovery && !/^\d{6}$/.test(code)) return setError('Masukkan kode pemulihan 6 digit.')
      if (!recovery && !old) return setError('Masukkan sandi Chat saat ini.')
      if (next.length < 12) return setError('Gunakan minimal 12 karakter untuk sandi baru.')
      if (next !== repeat) return setError('Konfirmasi sandi baru belum cocok.')
      if (old === next) return setError('Pilih sandi yang berbeda dari sandi saat ini.')
    }
    inFlight.current = true
    setBusy(true)
    let auth: ReturnType<typeof temporaryAuth> | undefined
    let session = false
    let saved = false
    try {
      auth = temporaryAuth()
      if (request) {
        const { error: failure } = await auth.resetPasswordForEmail(address)
        if (failure?.status === 429) {
          wait()
          return setError('Terlalu banyak permintaan. Tunggu sebelum meminta kode lagi.')
        }
        if (failure && failure.code !== 'user_not_found') {
          return setError('Permintaan kode belum berhasil. Periksa koneksi dan coba lagi nanti.')
        }
        wait()
        setRequested(true)
        setCode('')
        setNotice('Jika alamat ini terdaftar, kode pemulihan akan dikirim ke Gmail Anda.')
        return
      }
      const result = account
        ? await auth.signInWithPassword({ email: address, password: old })
        : await auth.verifyOtp({ type: 'recovery', email: address, token: code })
      session = Boolean(result.data.session)
      if (result.error?.status === 429) return setError('Terlalu banyak percobaan. Coba lagi nanti.')
      if (result.error && (!result.error.status || result.error.status >= 500)) {
        return setError('Verifikasi belum berhasil. Periksa koneksi dan coba lagi.')
      }
      if (result.error || !session || !result.data.user ||
          result.data.user.email?.toLowerCase() !== address ||
          (account && result.data.user.id !== account.id)) {
        return setError(account ? 'Sandi Chat saat ini tidak cocok.' : 'Kode salah atau kedaluwarsa. Gunakan kode pemulihan terbaru.')
      }
      if (!active.current) return
      const { error: failure } = await auth.updateUser({
        password: next, ...(account ? { current_password: old } : {}),
      })
      if (failure) {
        const reason = failure.code === 'same_password' ? 'Pilih sandi yang berbeda.'
          : failure.code === 'weak_password' ? 'Gunakan sandi yang lebih kuat.'
          : 'Sandi belum dapat diperbarui.'
        setCode('')
        return setError(reason + (recovery ? ' Minta kode baru sebelum mencoba lagi.' : ' Silakan coba kembali.'))
      }
      saved = true
      setOld('')
      setNext('')
      setRepeat('')
      setCode('')
    } catch {
      setError('Koneksi terganggu. Periksa koneksi sebelum mencoba lagi.')
    } finally {
      if (session && auth) {
        await auth.signOut({ scope: saved ? 'global' : 'local' }).catch(() => undefined)
      }
      inFlight.current = false
      if (active.current) setBusy(false)
    }
    if (saved && active.current) await done(address)
  }

  return (
    <Modal label={recovery ? 'Lupa sandi Chat' : 'Ganti sandi Chat'} close={dismiss}>
      <form className="chat-auth chat-password" onSubmit={e => { e.preventDefault(); void submit(requestOnly) }}>
        <p className="chat-gmail-note">Sandi ini hanya untuk Chat Fahri Studio. Sandi akun Google Anda tetap sama.</p>
        {requestOnly && (
          <label>Gmail terdaftar
            <input type="email" autoComplete="email" required disabled={busy} value={email} onChange={e => setEmail(e.target.value)} />
          </label>
        )}
        {recovery && requested && <>
          <div className="otp-help" role="note" id="recovery-note">
            <Mail size={19} aria-hidden="true" />
            <div><strong className="otp-help-title">Email belum terlihat?</strong>
              <p>Jika email dari Fahri Studio belum muncul di <strong>Kotak Masuk</strong>, segera periksa folder <strong>Spam</strong> di Gmail.</p>
            </div>
          </div>
          <label>Kode pemulihan 6 digit
            <input required autoComplete="one-time-code" inputMode="numeric" aria-describedby="recovery-note"
              disabled={busy} value={code} onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} />
          </label>
        </>}
        {!recovery && <label>Sandi Chat saat ini
          <input type="password" required autoComplete="current-password" disabled={busy} value={old} onChange={e => setOld(e.target.value)} />
        </label>}
        {!requestOnly && <>
          <label>Sandi baru (minimal 12 karakter)
            <input type={show ? 'text' : 'password'} required autoComplete="new-password" spellCheck={false} autoCapitalize="none"
              disabled={busy} value={next} onChange={e => setNext(e.target.value)} />
          </label>
          <label>Konfirmasi sandi baru
            <input type={show ? 'text' : 'password'} required autoComplete="new-password" spellCheck={false} autoCapitalize="none"
              disabled={busy} value={repeat} onChange={e => setRepeat(e.target.value)} />
          </label>
          <button type="button" className="chat-pass-link" disabled={busy} aria-pressed={show} onClick={() => setShow(!show)}>
            {show ? 'Sembunyikan' : 'Tampilkan'} sandi baru
          </button>
          <p className="chat-gmail-note">Setelah berhasil, masuk kembali dengan sandi baru.</p>
        </>}
        {notice && <p className="chat-notice" role="status">{notice}</p>}
        {error && <p className="chat-error" role="alert">{error}</p>}
        <button type="submit" className="pill bright" disabled={busy || (requestOnly && seconds > 0)}>
          <KeyRound size={16} aria-hidden="true" />
          {busy ? 'Memproses…' : requestOnly ? (seconds ? 'Tunggu ' + seconds + ' detik' : 'Kirim kode pemulihan') : 'Simpan sandi baru'}
        </button>
        {recovery && requested && <>
          <button type="button" className="pill" disabled={busy || seconds > 0} onClick={() => void submit(true)}>
            {seconds ? 'Kirim ulang dalam ' + seconds + ' detik' : 'Kirim ulang kode'}
          </button>
          <button type="button" className="chat-pass-link" disabled={busy} onClick={() => {
            setRequested(false)
            setNext('')
            setRepeat('')
            setCode('')
            setShow(false)
            setError('')
            setNotice('')
          }}>Ganti alamat Gmail</button>
        </>}
        <button type="button" disabled={busy} className="pill" onClick={dismiss}>{recovery ? 'Kembali ke Sign in' : 'Batal'}</button>
      </form>
    </Modal>
  )
}
