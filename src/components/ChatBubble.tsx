import { useEffect, useState } from 'react'
import { Check, CheckCheck, Clock3, Trash2 } from 'lucide-react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { Modal } from './MediaViewer'
import { seenByPeer, type PeerState } from '../utils/chatInteractions'

export function useChatPeer(client: SupabaseClient | null, room: string, uid?: string) {
  const [peer, setPeer] = useState<{ key: string; data: PeerState } | null>(null)
  const key = uid + '/' + room
  useEffect(() => {
    if (!client || !room || !uid) return
    let active = true
    let pending = false
    const sync = async () => {
      if (pending || document.hidden || !navigator.onLine) return
      pending = true
      try {
        const { data, error } = await client.rpc('chat_peer_state', { p_conversation_id: room })
        if (active && !error && data?.[0]) setPeer({ key, data: data[0] })
      } finally { pending = false }
    }
    void sync()
    const timer = window.setInterval(sync, 5000)
    window.addEventListener('focus', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      active = false
      window.clearInterval(timer)
      window.removeEventListener('focus', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [client, room, uid, key])
  return peer?.key === key ? peer.data : null
}

type Props = {
  message: { id: string; client_message_id: string; created_at: string; deleted_at?: string | null; body: string }
  own: boolean
  peer: PeerState | null
  remove: () => Promise<boolean>
}

export function ChatBubble({ message, own, peer, remove }: Props) {
  const [confirm, setConfirm] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const pending = message.id === message.client_message_id
  const seen = !pending && seenByPeer(peer, message.created_at, message.id)
  const label = pending ? 'Mengirim' : seen ? 'Dibaca' : 'Terkirim'
  const Icon = pending ? Clock3 : seen ? CheckCheck : Check
  async function erase() {
    if (busy) return
    setBusy(true)
    try {
      if (await remove()) setConfirm(false)
      else setFailed(true)
    } catch { setFailed(true) }
    finally { setBusy(false) }
  }
  return (
    <div className={'chat-bubble' + (own ? ' own' : '')}>
      {message.deleted_at ? <em>Pesan dihapus</em> : <span>{message.body}</span>}
      <div className="chat-stamp">
        {own && !pending && !message.deleted_at && (
          <button type="button" title="Hapus pesan" aria-label="Hapus pesan"
            onClick={() => { setFailed(false); setConfirm(true) }}><Trash2 size={15} /></button>
        )}
        <time>{new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>
        {own && !message.deleted_at && (
          <i role="img" aria-label={label} title={label} className={seen ? 'chat-seen' : ''}>
            <Icon size={18} strokeWidth={2.6} aria-hidden="true" />
          </i>
        )}
      </div>
      {confirm && !message.deleted_at && (
        <Modal label="Hapus pesan?" close={() => { if (!busy) setConfirm(false) }}>
          <div className="chat-auth">
            <p>Isi pesan akan dihapus untuk Anda dan penerima. Tindakan ini tidak bisa dibatalkan.</p>
            {failed && <p className="chat-error" role="alert">Pesan belum terhapus. Silakan coba lagi.</p>}
            <button type="button" className="pill" disabled={busy} onClick={() => setConfirm(false)}>Batal</button>
            <button type="button" className="pill chat-erase" disabled={busy} onClick={() => void erase()}>
              {busy ? 'Menghapus…' : 'Hapus untuk semua'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
