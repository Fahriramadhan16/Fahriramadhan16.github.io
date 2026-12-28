import { useEffect, useState } from 'react'
import { Bell, BellOff, Volume2 } from 'lucide-react'
import { soundService, writePref } from '../services/audio'

export function ChatBar({ handle, admin, arrival, muted, onMute }: {
  handle: string; admin: boolean; arrival: number; muted: boolean; onMute: (value: boolean) => void
}) {
  const [hint, setHint] = useState('')
  const [incoming, setIncoming] = useState(false)
  useEffect(() => {
    if (!arrival) return
    setIncoming(true)
    const timer = window.setTimeout(() => setIncoming(false), 3500)
    return () => window.clearTimeout(timer)
  }, [arrival])
  const [ready, setReady] = useState(false)
  const [update, setUpdate] = useState(false)
  const [audio, setAudio] = useState(soundService.getState())
  const audible = audio.enabled && audio.volume > 0 && !muted

  useEffect(() => {
    const arm = async () => {
      const current = soundService.getState()
      setAudio(current)
      if (!muted && current.enabled && current.volume > 0)
        setReady(await soundService.armChatBell())
    }
    const observe = () => setAudio(soundService.getState())
    window.addEventListener('pointerdown', arm)
    window.addEventListener('keydown', arm)
    window.addEventListener('focus', observe)
    window.addEventListener('click', observe)
    return () => {
      window.removeEventListener('pointerdown', arm)
      window.removeEventListener('keydown', arm)
      window.removeEventListener('focus', observe)
      window.removeEventListener('click', observe)
    }
  }, [muted])

  useEffect(() => {
    if (!import.meta.env.PROD || location.protocol === 'file:') return
    const entry = document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.src
    if (!entry) return
    let last = 0
    const check = async () => {
      if (document.hidden || Date.now() - last < 60000) return
      last = Date.now()
      try {
        const res = await fetch('./index.html', { cache: 'no-store' })
        if (!res.ok) return
        const path = (await res.text()).match(/src=["']([^"']*assets\/index-[\w-]+\.js)["']/)?.[1]
        if (path && new URL(path, document.baseURI).href !== entry) setUpdate(true)
      } catch { /* Offline tabs keep their drafts. */ }
    }
    const timer = window.setInterval(check, 120000)
    window.addEventListener('focus', check)
    void check()
    return () => { window.clearInterval(timer); window.removeEventListener('focus', check) }
  }, [])

  async function testBell() {
    const ok = await soundService.armChatBell()
    setReady(ok)
    setHint(ok && soundService.play('chatBell', { force: true })
      ? 'Bel diuji. Jika tidak terdengar, periksa volume dan izin suara tab.'
      : 'Browser memblokir suara. Izinkan suara situs, lalu coba lagi.')
  }

  return <>
    <div className="chat-account">
      <div><small role="status">{admin ? 'Admin' : 'Pengunjung'} · {incoming ? 'Pesan baru' : 'Akun aktif'}</small><strong>{handle || 'Memuat profil…'}</strong></div>
      <button type="button" aria-pressed={audible} aria-label={audible ? 'Bisukan bel' : 'Aktifkan bel'}
        onClick={() => {
          if (!audio.enabled || !audio.volume) {
            setHint('Aktifkan Sound dan naikkan volume di Settings untuk mendengar bel.')
            return
          }
          writePref('chatMuted', muted ? 'off' : 'on')
          onMute(!muted)
          if (muted) void testBell()
          else setHint('Bel pesan masuk dibisukan.')
        }}>
        {audible ? <Bell size={17}/> : <BellOff size={17}/>}
        {audible ? (ready ? 'Aktif' : 'Bel') : 'Senyap'}
      </button>
      <button type="button" onClick={() => void testBell()}><Volume2 size={16}/> Uji bel</button>
    </div>
    {hint && <button type="button" className="chat-hint" onClick={() => setHint('')}>{hint} ×</button>}
    {update && <button type="button" className="chat-hint" onClick={() => location.reload()}>
      Versi Chat baru tersedia. Simpan draf Anda lalu tekan untuk memuat ulang.
    </button>}
  </>
}
