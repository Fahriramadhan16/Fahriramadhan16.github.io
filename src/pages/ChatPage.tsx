import { ChatBar } from '../components/ChatBar'
import { tabAuth } from '../utils/chatSession'
import { ChatBubble, useChatPeer } from '../components/ChatBubble'
import { composerKey } from '../utils/chatInteractions'
import { readPref, soundService } from '../services/audio'
import { ChatPassword } from '../components/ChatPassword'
import { chatAuthMessage } from '../utils/chatAuthMessage'
import { useEffect, useRef, useState } from 'react'
import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js'
import { ArrowLeft, LogOut, Mail, RefreshCw, Send, Settings } from 'lucide-react'
import { profileConfig } from '../config/site'
import { Modal } from '../components/MediaViewer'
import { isChatGmailAddress, isValidChatUsername } from '../utils/chat'

type ChatMessage = {
  deleted_at?: string | null
  id: string
  conversation_id: string
  body: string
  sender_id: string
  created_at: string
  client_message_id: string
}

type AuthMode = 'signin' | 'signup' | 'verify'
type InboxRow = {
  conversation_id: string
  visitor_id: string
  visitor_username: string
  visitor_display_name: string
  visitor_avatar_initial: string
  visitor_avatar_color: string
  last_activity_at: string
  unread_count: number
  preview: string | null
}

let sharedClient: SupabaseClient | undefined
function chatClient(): SupabaseClient | null {
  const url = import.meta.env.VITE_SUPABASE_URL
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) return null
  return sharedClient ??= createClient(url, key, { auth: tabAuth(new URL(url).host) })
}

export function ChatPage() {
  const [generation, reset] = useState(0)
  return <ChatSession key={generation} restart={() => reset(n => n + 1)} />
}

function ChatSession({ restart }: { restart: () => void }) {
  const identity = useRef<string | null>(null)
  const [client] = useState(chatClient)
  const [user, setUser] = useState<User | null>(null)
  const [role, setRole] = useState<'visitor' | 'admin' | null>(null)
  const [loading, setLoading] = useState(true)
  const [passwordPanel, setPasswordPanel] = useState<'recover' | 'change' | null>(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState<AuthMode>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [confirmPassword, setConfirmPassword] = useState('')
  const [username, setUsername] = useState('')
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [conversationId, setConversationId] = useState('')
  const [inbox, setInbox] = useState<InboxRow[]>([])
  const [selectedInbox, setSelectedInbox] = useState<InboxRow | null>(null)
  const [profileOpen, setProfileOpen] = useState(false)
  const peer = useChatPeer(client, conversationId, user?.id)
  const [handle, setHandle] = useState('')
  const [muted, setMuted] = useState(() => readPref('chatMuted', 'off') === 'on')
  const muteRef = useRef(muted)
  const [arrival, setArrival] = useState(0)
  const recentBell = useRef(0)
  const inboxTimes = useRef<Map<string, number> | null>(null)
  const roomTimes = useRef(new Map<string, number>())
  const notified = useRef(new Map<string, number>())
  function ring(room: string, stamp: number) {
    if (stamp <= (notified.current.get(room) ?? 0)) return
    notified.current.set(room, stamp)
    const now = Date.now()
    if (now - recentBell.current < 1100) return
    recentBell.current = now
    setArrival(now)
    if (!muteRef.current) soundService.play('chatBell')
  }
  const [mobileThreadOpen, setMobileThreadOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [resendSeconds, setResendSeconds] = useState(0)
  const threadRef = useRef<HTMLDivElement>(null)
  const roomVersion = useRef(0)
  const [sending, setSending] = useState(false)
  function resetPendingSend() {
    roomVersion.current++
    setSending(false)
  }
  const messageLoadRef = useRef(0)
  const inboxRequest = useRef(0)
  const [inboxFailed, setInboxFailed] = useState(false)
  const lastRead = useRef('')

  const [cooldown, setCooldown] = useState({ address: '', until: 0 })
  const normalizedAddress = email.trim().toLowerCase()
  function waitForEmail() {
    setCooldown({ address: normalizedAddress, until: Date.now() + 60_000 })
    setResendSeconds(60)
  }
  useEffect(() => {
    if (cooldown.address !== normalizedAddress) {
      setResendSeconds(0)
      return
    }
    let timer = 0
    const tick = () => {
      window.clearTimeout(timer)
      const remaining = Math.max(0, Math.ceil((cooldown.until - Date.now()) / 1000))
      setResendSeconds(remaining)
      if (remaining > 0) timer = window.setTimeout(tick, 1000)
    }
    tick()
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [cooldown, normalizedAddress])

  function maskedEmail(value: string) {
    const [local, domain] = value.trim().toLowerCase().split('@')
    if (!local || !domain) return value
    const visible = local.slice(0, Math.min(2, local.length))
    return `${visible}${'•'.repeat(Math.max(3, local.length - visible.length))}@${domain}`
  }

  useEffect(() => {
    if (!client) {
      setLoading(false)
      setAuthOpen(true)
      return
    }
    let active = true
    let init: number | undefined
    const { data } = client.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      const account = session?.user ?? null
      if (identity.current && account && identity.current !== account.id) {
        identity.current = null
        setRole(null)
        restart()
        return
      }
      const changed = identity.current !== account?.id
      identity.current = account?.id ?? null
      setUser(account)
      setLoading(false)
      if (account && changed) {
        // Do not issue another auth operation while the SDK holds its event lock.
        init = window.setTimeout(() => {
          if (active && identity.current === account.id) void loadAccount(account)
        }, 0)
      }
      if (!account) {
        window.clearTimeout(init)
        setPasswordPanel(null)
        setProfileOpen(false)
        resetPendingSend(); messageLoadRef.current += 1
        setRole(null)
        setMessages([])
        setConversationId('')
        inboxRequest.current++
        lastRead.current = ''
        setInboxFailed(false)
        setMobileThreadOpen(false)
        setSearch('')
        setArrival(0)
        setHandle('')
        inboxTimes.current = null
        roomTimes.current.clear()
        notified.current.clear()
        setUsername('')
        setInbox([])
        setSelectedInbox(null)
        setDraft('')
        setAuthOpen(true)
      }
    })
    return () => {
      active = false
      window.clearTimeout(init)
      identity.current = null
      inboxRequest.current++
      messageLoadRef.current++
      roomVersion.current++
      data.subscription.unsubscribe()
    }
  }, [client])

  async function loadAccount(account: User) {
    if (!client) return
    const { data, error: roleError } = await client.rpc('chat_my_role')
    if (identity.current !== account.id) return
    if (roleError) {
      setAuthOpen(true)
      setError('Chat belum bisa dimuat. Periksa koneksi lalu muat ulang halaman.')
      return
    }
    if (data !== 'admin' && data !== 'visitor') {
      setRole(null)
      setAuthOpen(true)
      setError('Akun belum memenuhi verifikasi Gmail untuk Chat.')
      return
    }
    const nextRole = data
    setRole(nextRole)
    setAuthOpen(false)
    if (nextRole === 'visitor') {
      const currentUser = account ?? (await client.auth.getUser()).data.user
      const registeredUsername =
        typeof currentUser?.user_metadata?.chat_username === 'string'
          ? currentUser.user_metadata.chat_username
          : ''
      if (registeredUsername) setUsername(registeredUsername)
    }
    if (nextRole === 'visitor') {
      await openVisitorConversation()
    }
    if (identity.current !== account.id) return
    await ensureProfile(account)
    if (identity.current !== account.id) return
    if (nextRole === 'admin') await loadInbox()
  }

  async function ensureProfile(account?: User) {
    if (!client) return
    const { data, error: profileError } = await client.rpc('chat_profile_self')
    if (profileError) {
      setError(/username already|duplicate key/i.test(profileError.message) ? 'Username sudah digunakan. Pilih nama lain.' : 'Periksa nama pengguna dan coba kembali.')
      return
    }
    // PostgREST can return an empty composite with every field set to null.
    if (!data?.username) {
      const currentUser = account ?? (await client.auth.getUser()).data.user
      const metadataUsername =
        typeof currentUser?.user_metadata?.chat_username === 'string'
          ? currentUser.user_metadata.chat_username
          : username
      if (metadataUsername) {
        const { error: completeError } = await client.rpc('chat_complete_profile', {
          p_username: metadataUsername,
          p_display_name: metadataUsername,
        })
        if (!completeError) {
          setHandle(metadataUsername.toLowerCase())
          setUsername(metadataUsername.toLowerCase())
          return
        }
        setError(/username already|duplicate key/i.test(completeError.message) ? 'Username sudah digunakan. Pilih nama lain.' : 'Periksa nama pengguna dan coba kembali.')
      }
      setUsername(metadataUsername || '')
      setProfileOpen(true)
    } else {
      const profile = data as { username?: string; display_name?: string }
      if (profile.username) setUsername(profile.username)
      setHandle(profile.username || '')
    }
  }

  async function saveProfile() {
    if (!client) return
    setError('')
    const chosenUsername = username.trim()
    if (!isValidChatUsername(chosenUsername)) {
      setError('Username 3–24 karakter: huruf, angka, atau garis bawah; hindari nama yang dicadangkan.')
      return
    }
    const { error: profileError } = await client.rpc('chat_complete_profile', {
      p_username: chosenUsername,
      p_display_name: chosenUsername,
    })
    if (profileError) setError(/username already|duplicate key/i.test(profileError.message) ? 'Username sudah digunakan. Pilih nama lain.' : 'Periksa nama pengguna dan coba kembali.')
    else {
      setHandle(chosenUsername.toLowerCase())
      setUsername(chosenUsername.toLowerCase())
      setProfileOpen(false)
    }
  }

  async function loadInbox() {
    if (!client) return
    const sequence = ++inboxRequest.current
    const { data, error: inboxError } = await client.rpc('chat_inbox')
    if (sequence !== inboxRequest.current) return
    setInboxFailed(Boolean(inboxError))
    if (inboxError) return
    const rows = ((data ?? []) as InboxRow[]).filter(row => row.visitor_id !== identity.current)
    // Reconcile the unread list when the WebSocket missed an insert.
    const previous = inboxTimes.current
    inboxTimes.current = new Map(rows.map(row => [row.conversation_id, Date.parse(row.last_activity_at)]))
    if (previous) {
      for (const row of rows) {
        const stamp = Date.parse(row.last_activity_at)
        if (row.unread_count > 0 && stamp > (previous.get(row.conversation_id) ?? 0)) {
          ring(row.conversation_id, stamp)
        }
      }
    }
    setInbox(rows)
    setSelectedInbox(current => current &&
      (rows.find(row => row.conversation_id === current.conversation_id) ?? current))
  }

  async function markSeen(id: string, messageId: string) {
    if (!client || document.visibilityState !== 'visible' || !document.hasFocus() || lastRead.current === messageId) return
    const { error: failure } = await client.rpc('chat_mark_read', {
      p_conversation_id: id, p_message_id: messageId,
    })
    if (!failure) {
      lastRead.current = messageId
      if (role === 'admin') void loadInbox()
    }
  }

  async function selectInbox(row: InboxRow) {
    resetPendingSend(); messageLoadRef.current += 1
    setMessages([])
    setDraft('')
    setSelectedInbox(row)
    setConversationId(row.conversation_id)
    setMobileThreadOpen(true)
    await loadMessages(row.conversation_id)
  }

  async function openVisitorConversation() {
    if (!client) return
    const { data, error: rpcError } = await client.rpc('chat_open_conversation')
    if (rpcError) {
      setError('Chat belum bisa dimuat. Periksa koneksi lalu muat ulang halaman.')
      return
    }
    const id = data ? String(data) : ''
    setConversationId(id)
    if (id) await loadMessages(id)
  }

  async function loadMessages(id: string) {
    if (!client) return
    const requestId = ++messageLoadRef.current
    const { data, error: queryError } = await client
      .from('chat_messages')
      .select('id,conversation_id,body,sender_id,created_at,client_message_id,deleted_at')
      .eq('conversation_id', id)
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .limit(30)
    if (requestId !== messageLoadRef.current) return
    if (queryError) setError('Chat belum bisa dimuat. Periksa koneksi lalu muat ulang halaman.')
    else {
      const loaded = [...((data ?? []) as ChatMessage[])].reverse()
      const latest = loaded[loaded.length - 1]
      const previous = roomTimes.current.get(id)
      const stamp = latest ? Date.parse(latest.created_at) : 0
      roomTimes.current.set(id, Math.max(previous ?? 0, stamp))
      if (role === 'visitor' && previous !== undefined && stamp > previous &&
          latest && latest.sender_id !== user?.id && !latest.deleted_at) ring(id, stamp)
      setMessages((current) => {
        const merged = loaded.map(row =>
          current.find(m => m.id === row.id && m.deleted_at) ?? row)
        for (const message of current) {
          if (
            message.conversation_id === id &&
            !merged.some(
              (item) =>
                item.id === message.id ||
                (item.sender_id === message.sender_id &&
                  item.client_message_id === message.client_message_id),
            )
          ) {
            merged.push(message)
          }
        }
        return merged.sort((a, b) => a.created_at.localeCompare(b.created_at))
      })
      if (loaded.length > 0 && document.visibilityState === 'visible') {
        await markSeen(id, loaded[loaded.length - 1].id)
      }
    }
  }

  useEffect(() => {
    if (!client || !user || !role) return
    let active = true
    const refresh = () => {
      if (!active || document.visibilityState !== 'visible' || !navigator.onLine) return
      if (role === 'admin') void loadInbox()
      if (conversationId) void loadMessages(conversationId)
    }
    // Reconcile missed inserts after mobile suspension or a dropped WebSocket.
    const timer = window.setInterval(refresh, 15000)
    window.addEventListener('online', refresh)
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    const channel = client
      .channel(role === 'admin' ? 'chat-admin-realtime' : `chat-thread-${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          ...(role === 'visitor' && conversationId
            ? { filter: `conversation_id=eq.${conversationId}` }
            : {}),
        },
        (payload) => {
          if (!active) return
            const incoming = payload.new as ChatMessage
            if (incoming.sender_id !== user.id && !incoming.deleted_at) {
              ring(incoming.conversation_id, Date.parse(incoming.created_at))
            }
          const isActiveRoom = Boolean(conversationId) && incoming.conversation_id === conversationId
          if (isActiveRoom) {
            setMessages((current) => {
              const existingIndex = current.findIndex(
                (message) =>
                  message.id === incoming.id ||
                  (message.sender_id === incoming.sender_id &&
                    message.client_message_id === incoming.client_message_id),
              )
              if (existingIndex < 0) return [...current, incoming].sort((a, b) =>
                a.created_at.localeCompare(b.created_at),
              )
              const merged = [...current]
              merged[existingIndex] = incoming
              return merged
            })
            if (document.visibilityState === 'visible') {
              void markSeen(incoming.conversation_id, incoming.id)
            }
          }
          if (role === 'admin') void loadInbox()
        },
      )
      .on('postgres_changes', {
        event: 'UPDATE', schema: 'public', table: 'chat_messages',
        ...(role === 'visitor' && conversationId ? { filter: 'conversation_id=eq.' + conversationId } : {}),
      }, payload => {
        const m = payload.new as ChatMessage
        if (!active || !m.deleted_at) return
        if (m.conversation_id === conversationId) applyRemoval(m.id, m.deleted_at)
        if (role === 'admin') void loadInbox()
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') refresh()
      })
    return () => {
      active = false
      window.clearInterval(timer)
      window.removeEventListener('online', refresh)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
      void client.removeChannel(channel)
    }
  }, [client, user, role, conversationId])

  const authBusy = useRef(false)
  const [submitting, setSubmitting] = useState(false)

  async function runAuth(action: 'signin' | 'signup' | 'verify' | 'resend') {
    if (authBusy.current) return
    if ((action === 'signup' || action === 'resend') && cooldown.address === normalizedAddress && cooldown.until > Date.now()) {
      setShowPassword(false)
      setError('')
      setNotice('Periksa email terakhir sebelum meminta kode baru.')
      setAuthMode('verify')
      return
    }
    authBusy.current = true
    setSubmitting(true)
    setShowPassword(false)
    setError('')
    setNotice('')
    try {
      await ({ signin: signIn, signup: signUp, verify: verifyOtp, resend: resendOtp })[action]()
    } catch (failure) {
      setError(chatAuthMessage(action, failure))
    } finally {
      authBusy.current = false
      setSubmitting(false)
    }
  }

  function switchAuth(mode: 'signin' | 'signup') {
    setShowPassword(false)
    setPassword('')
    setConfirmPassword('')
    setNotice('')
    setOtp('')
    setError('')
    setAuthMode(mode)
  }

  async function signIn() {
    if (!client) return
    setError('')
    const { data, error: signError } = await client.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    })
    if (signError) {
      if (signError.code === 'email_not_confirmed') {
        setPassword('')
        setConfirmPassword('')
        setOtp('')
        setAuthMode('verify')
      }
      setError(chatAuthMessage('signin', signError))
      return
    }
    if (data.session && data.user) {
      setPassword('')
      setConfirmPassword('')
      setOtp('')
      setAuthOpen(false)
    } else {
      switchAuth('signin')
      setNotice('Silakan masuk kembali dengan Gmail dan sandi Chat.')
    }
  }

  async function signUp() {
    if (!client) return
    setError('')
    const normalizedEmail = email.trim().toLowerCase()
    if (!isChatGmailAddress(normalizedEmail)) {
      setError('Gunakan alamat Gmail dengan domain tepat gmail.com.')
      return
    }
    if (!isValidChatUsername(username)) {
      setError('Username harus 3–24 karakter: huruf, angka, atau garis bawah.')
      return
    }
    if (password.length < 12) {
      setError('Password Chat minimal 12 karakter.')
      return
    }
    if (authMode === 'signup' && password !== confirmPassword) {
      setError('Konfirmasi password tidak sama.')
      return
    }
    const { error: signError } = await client.auth.signUp({
      email: normalizedEmail,
      password,
      options: { data: { chat_username: username.trim() } },
    })
    if (signError) {
      if (signError.status === 429) {
        waitForEmail()
        setAuthMode('verify')
        setPassword('')
        setConfirmPassword('')
      }
      setError(chatAuthMessage('signup', signError))
      return
    }
    setPassword('')
    setConfirmPassword('')
    waitForEmail()
    setOtp('')
    setAuthMode('verify')
  }

  async function verifyOtp() {
    if (!client) return
    setError('')
    const normalizedEmail = email.trim().toLowerCase()
    const { data, error: verifyError } = await client.auth.verifyOtp({
      email: normalizedEmail,
      token: otp.trim(),
      type: 'email',
    })
    if (verifyError) {
      setError(chatAuthMessage('verify', verifyError))
      return
    }
    if (data.session && data.user) {
      setPassword('')
      setConfirmPassword('')
      setOtp('')
      setAuthOpen(false)
    } else {
      switchAuth('signin')
      setNotice('Silakan masuk kembali dengan Gmail dan sandi Chat.')
    }
  }

  async function resendOtp() {
    if (!client) return
    setError('')
    setNotice('')
    const { error: resendError } = await client.auth.resend({
      type: 'signup',
      email: email.trim().toLowerCase(),
    })
    if (resendError) {
      if (resendError.status === 429) waitForEmail()
      setError(chatAuthMessage('resend', resendError))
    } else {
      setOtp('')
      setNotice('Permintaan diterima. Gunakan kode dari email terbaru jika tersedia.')
      waitForEmail()
    }
  }

  async function removeMessage(message: ChatMessage) {
    if (!client || message.sender_id !== user?.id || conversationId !== message.conversation_id) return false
    const { data, error: failure } = await client.rpc('chat_remove_own', { p_message_id: message.id })
    if (failure || !data) return false
    applyRemoval(message.id, data)
    if (role === 'admin') void loadInbox()
    return true
  }

  function applyRemoval(id: string, stamp: string) {
    setMessages(current => current.map(m => m.id === id
      ? { ...m, body: 'Pesan dihapus', deleted_at: stamp } : m))
  }

  async function sendMessage() {
    if (!client || sending || !draft.trim() || (role === 'admin' && !conversationId)) return
    setError('')
    const version = roomVersion.current
    setSending(true)
    const { data: current, error: authError } = await client.auth.getSession()
    if (version !== roomVersion.current) return
    if (authError || !user || user.id !== current.session?.user.id || user.id !== identity.current ||
        (role === 'admin' && (!selectedInbox || selectedInbox.visitor_id === user.id ||
          selectedInbox.conversation_id !== conversationId))) {
      setSending(false)
      setError('Sesi atau percakapan berubah. Buka kembali Chat sebelum mengirim.')
      return
    }
    const body = draft.trim()
    const clientMessageId = crypto.randomUUID()
    setDraft('')
    setMessages((current) => [
      ...current,
      {
        id: clientMessageId,
        conversation_id: conversationId,
        body,
        sender_id: user?.id ?? '',
        created_at: new Date().toISOString(),
        client_message_id: clientMessageId,
      },
    ])
    const { data, error: sendError } = await client.rpc('chat_send_message', {
      p_conversation_id: conversationId || null,
      p_client_message_id: clientMessageId,
      p_body: body,
    })
    if (version !== roomVersion.current) return
    setSending(false)
    if (sendError) {
      setError(/limit|too many/i.test(sendError.message) ? 'Terlalu banyak pesan. Tunggu 10 detik lalu coba lagi.' : 'Pesan gagal dikirim. Silakan coba lagi.')
      setMessages((current) => current.filter((m) => m.id !== clientMessageId))
      setDraft((current) => current || body)
    } else if (data) {
      const confirmed = data as ChatMessage
      setConversationId(confirmed.conversation_id)
      setMessages((current) => {
        return current.map((m) => (m.id === clientMessageId ? confirmed : m))
      })
    }
  }

  async function logout() {
    resetPendingSend(); messageLoadRef.current += 1
    setMessages([])
    setConversationId('')
    setRole(null)
    setInbox([])
    setSelectedInbox(null)
    setDraft('')
    if (client) await client.auth.signOut({ scope: 'local' })
  }

  async function passwordSaved(address: string) {
    if (user && client) {
      const { error: failure } = await client.auth.signOut({ scope: 'local' })
      if (failure) {
        setPasswordPanel(null)
        setError('Sandi tersimpan. Silakan keluar lalu masuk kembali dengan sandi baru.')
        return
      }
    }
    setPasswordPanel(null)
    setProfileOpen(false)
    switchAuth('signin')
    setEmail(address)
    setAuthOpen(true)
    setNotice('Sandi Chat berhasil diperbarui. Silakan masuk dengan sandi baru.')
  }

  function cancelChat() {
    location.replace('#/home')
  }

  useEffect(() => {
    const el = threadRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages[messages.length - 1]?.id, conversationId])

  if (loading) {
    return (
      <section className="chat-page" aria-label="Chat" aria-busy="true">
        <div className="chat-status">Memeriksa sesi Chat…</div>
      </section>
    )
  }

  return (
    <section className="chat-page" aria-label="Chat">
      {user && role && <ChatBar handle={handle} admin={role === 'admin'} arrival={arrival} muted={muted}
        onMute={next => { muteRef.current = next; setMuted(next) }} />}
      {!client ? (
        <div className="chat-unconfigured" role="note">
          <strong>Chat belum dikonfigurasi</strong>
          <p>Tambahkan publishable Supabase URL dan anon key untuk mengaktifkan autentikasi serta pesan privat.</p>
          <button type="button" className="pill" onClick={() => setAuthOpen(false)}>Kembali ke portofolio</button>
        </div>
      ) : user && role ? (
        role === 'admin' ? (
          <div className={'chat-admin-shell' + (mobileThreadOpen ? ' mobile-thread-open' : '')}>
            <aside className="chat-inbox">
              <div className="chat-inbox-title">
                <div className="chat-identity"><strong>Inbox</strong><small>{handle}</small></div>
                <span className="chat-admin-chip">Admin</span>
                <button type="button" className="circle chat-mobile-logout" aria-label="Keluar dari akun admin" onClick={() => void logout()}>
                  <LogOut size={18} />
                </button>
                <button type="button" className="circle" aria-label="Muat ulang inbox" title="Muat ulang inbox" onClick={() => void loadInbox()}>
                  <RefreshCw size={18} />
                </button>
                <button type="button" className="circle" aria-label="Ganti sandi admin" title="Ganti sandi" onClick={() => setPasswordPanel('change')}>
                  <Settings size={18} />
                </button>
              </div>
              <label className="chat-search">
                <span className="sr">Search chats</span>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search chats..."
                />
              </label>
              <div className="chat-inbox-list">
                {inbox
                  .filter((row) =>
                    `${row.visitor_username} ${row.visitor_display_name} ${row.preview ?? ''}`
                      .toLowerCase()
                      .includes(search.toLowerCase()),
                  )
                  .map((row) => (
                    <button
                      type="button"
                      className={'chat-inbox-row' + (selectedInbox?.conversation_id === row.conversation_id ? ' selected' : '')}
                      key={row.conversation_id}
                      onClick={() => void selectInbox(row)}
                    >
                      <span
                        className="chat-avatar small"
                        style={{ backgroundColor: row.visitor_avatar_color + '24', color: row.visitor_avatar_color }}
                      >
                        {row.visitor_username.slice(0, 1).toUpperCase()}
                      </span>
                      <span className="chat-inbox-copy">
                        <strong>{row.visitor_username}</strong>
                        <small>{row.preview || 'No messages yet'}</small>
                      </span>
                      {row.unread_count > 0 && <b className="chat-unread">{row.unread_count}</b>}
                    </button>
                  ))}
                {inboxFailed && <p role="alert" className="chat-empty">Inbox belum dapat diperbarui. Periksa koneksi lalu tekan Muat ulang inbox.</p>}
                {!inboxFailed && inbox.length === 0 && <p className="chat-empty">No conversations yet</p>}
              </div>
            </aside>
            <div className="chat-thread-shell admin-thread">
              <header className="chat-thread-header">
                <button type="button" className="circle chat-mobile-back" aria-label="Back to inbox" onClick={() => {
                    messageLoadRef.current++
                    setMobileThreadOpen(false)
                    setConversationId('')
                    setSelectedInbox(null)
                    setMessages([])
                    void loadInbox()
                  }}>
                  <ArrowLeft size={18} />
                </button>
                <div className="chat-avatar">
                  {(peer?.peer_username || selectedInbox?.visitor_username)?.slice(0, 1).toUpperCase() || 'FR'}
                </div>
                <div className="chat-peer">
                  <strong>{peer?.peer_username || selectedInbox?.visitor_username || 'Select a conversation'}</strong>
                  <span>{selectedInbox ? 'Percakapan pribadi' : 'Inbox admin'}</span>
                </div>
                <button type="button" className="circle" aria-label="Logout" onClick={() => void logout()}>
                  <LogOut size={18} />
                </button>
              </header>
              {selectedInbox ? (
                <>
                  <div className="chat-thread" ref={threadRef}>
                    {messages.map((message) => (
                      <ChatBubble key={message.id} message={message} own={message.sender_id === user.id}
                        peer={peer} remove={() => removeMessage(message)} />
                    ))}
                  </div>
                  {error && <div className="chat-error" role="alert">{error}</div>}
                  <form className="chat-composer" onSubmit={(event) => { event.preventDefault(); void sendMessage() }}>
                    <textarea onKeyDown={composerKey} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Write a reply..." rows={1} maxLength={2000} />
                    <button type="submit" className="chat-send" aria-label="Send reply" disabled={sending || !draft.trim()}>
                      <Send size={19} />
                    </button>
                  </form>
                </>
              ) : (
                <p className="chat-empty">Select a conversation</p>
              )}
            </div>
          </div>
        ) : (
          <div className="chat-thread-shell">
            <header className="chat-thread-header">
              <div className="chat-avatar">{peer?.peer_username?.slice(0, 1).toUpperCase() || 'FR'}</div>
              <div className="chat-peer">
                <strong>{peer?.peer_username || profileConfig.name}</strong>
                <span><b className="owner-dot" /> Pemilik</span>
              </div>
              <button type="button" className="circle" aria-label="Pengaturan akun" onClick={() => { setUsername(handle || username); setProfileOpen(true) }}>
                <Settings size={18} />
              </button>
              <button type="button" className="circle" aria-label="Logout" onClick={() => void logout()}>
                <LogOut size={18} />
              </button>
            </header>
            <div className="chat-thread" ref={threadRef}>
              {messages.length === 0 ? (
                <p className="chat-empty">Send your first message to Fahri</p>
              ) : messages.map((message) => (
                <ChatBubble key={message.id} message={message} own={message.sender_id === user.id}
                        peer={peer} remove={() => removeMessage(message)} />
              ))}
            </div>
            {error && <div className="chat-error" role="alert">{error}</div>}
            <form className="chat-composer" onSubmit={(event) => { event.preventDefault(); void sendMessage() }}>
              <textarea onKeyDown={composerKey} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Type a message..." rows={1} maxLength={2000} />
              <button type="submit" className="chat-send" aria-label="Send message" disabled={sending || !draft.trim()}>
                <Send size={19} />
              </button>
            </form>
          </div>
        )
      ) : null}

      {profileOpen && (
        <Modal label="Profil Chat" close={() => setProfileOpen(false)}>
          <form className="chat-auth" onSubmit={(event) => { event.preventDefault(); void saveProfile() }}>
            <label>
              Username
              <input
                value={username}
                autoComplete="username"
                maxLength={24}
                onChange={(event) => setUsername(event.target.value)}
              />
            </label>
            <p>Username ini menjadi nama tampilan Anda di percakapan.</p>
            {error && <p className="chat-error" role="alert">{error}</p>}
            <button type="submit" className="pill bright">Simpan profil</button>
            <button type="button" className="pill" onClick={() => { setProfileOpen(false); setPasswordPanel('change') }}>Ganti sandi</button>
          </form>
        </Modal>
      )}

      {passwordPanel && (passwordPanel === 'recover' ? !user : !!user) && (
        <ChatPassword
          key={user?.id ?? 'recover'}
          account={user}
          initialEmail={email}
          close={() => {
            setPasswordPanel(null)
            if (role === 'visitor') setProfileOpen(true)
          }}
          done={passwordSaved}
        />
      )}

      {authOpen && !passwordPanel && (
        <Modal
          label={authMode === 'verify' ? 'Verify Gmail' : 'Chat with Fahri'}
          close={() => {
            setAuthOpen(false)
            cancelChat()
          }}
        >
          {!client ? (
            <div className="chat-auth">
              <p>Chat belum tersedia di versi ini. Silakan kembali ke portofolio atau hubungi Fahri lewat email.</p>
            </div>
          ) : authMode === 'verify' ? (
            <form className="chat-auth" onSubmit={(event) => { event.preventDefault(); void runAuth('verify') }}>
              <p>Masukkan kode 6 digit terbaru yang dikirim ke <strong>{maskedEmail(email)}</strong>. Kode berlaku selama 10 menit.</p>
              <div className="otp-help" id="otp-help" role="note">
                <Mail size={19} aria-hidden="true" />
                <div>
                  <strong className="otp-help-title">Email verifikasi belum terlihat?</strong>
                  <p>Jika email dari Fahri Studio belum muncul di <strong>Kotak Masuk</strong>, segera periksa folder <strong>Spam</strong> di Gmail.</p>
                </div>
              </div>
              <label>
                Kode verifikasi
                <input inputMode="numeric" autoComplete="one-time-code" aria-describedby="otp-help" value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} />
              </label>
              {notice && <p className="chat-notice" role="status">{notice}</p>}
              {error && <p className="chat-error" role="alert">{error}</p>}
              <button type="submit" className="pill bright" disabled={submitting || otp.length !== 6}>{submitting ? "Memproses…" : "Verifikasi"}</button>
              <button type="button" className="pill" disabled={submitting || resendSeconds > 0} onClick={() => void runAuth('resend')}>
                {resendSeconds > 0 ? `Kirim ulang dalam ${resendSeconds} detik` : 'Kirim ulang'}
              </button>
              <button type="button" className="pill" disabled={submitting} onClick={() => switchAuth('signup')}>Ganti alamat</button>
              <button type="button" className="pill" disabled={submitting} onClick={() => switchAuth('signin')}>Kembali ke Sign in</button>
            </form>
          ) : (
            <form className="chat-auth" onSubmit={(event) => { event.preventDefault(); void runAuth(authMode) }}>
              {authMode === 'signup' && (
                <label>
                  Username
                  <input value={username} autoComplete="username" onChange={(event) => setUsername(event.target.value)} />
                </label>
              )}
              <label>
                Gmail
                <input type="email" value={email} autoComplete="email" onChange={(event) => setEmail(event.target.value)} />
              </label>
              <label>
                Password Chat
                <span className="chat-password-row">
                  <input disabled={submitting} spellCheck={false} autoCapitalize="none" type={showPassword ? 'text' : 'password'} value={password} autoComplete={authMode === 'signin' ? 'current-password' : 'new-password'} onChange={(event) => setPassword(event.target.value)} />
                  <button type="button" className="pill" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}>
                    {showPassword ? 'Sembunyikan' : 'Tampilkan'}
                  </button>
                </span>
              </label>
              {authMode === 'signup' && (
                <label>
                  Konfirmasi password
                  <input disabled={submitting} spellCheck={false} autoCapitalize="none" type={showPassword ? 'text' : 'password'} value={confirmPassword} autoComplete="new-password" onChange={(event) => setConfirmPassword(event.target.value)} />
                </label>
              )}
              <p className="chat-gmail-note">Gunakan Gmail <strong>@gmail.com</strong>. Tidak memakai password Google atau akses kotak masuk.</p>
              {notice && <p className="chat-notice" role="status">{notice}</p>}
              {error && <p className="chat-error" role="alert">{error}</p>}
              {authMode === 'signin' ? (
                <>
                  <button type="button" className="chat-pass-link" disabled={submitting} onClick={() => {
                    switchAuth('signin')
                    setPasswordPanel('recover')
                  }}>Lupa sandi?</button>
                  <button type="submit" className="pill bright" disabled={submitting}>{submitting ? "Memproses…" : "Sign in"}</button>
                  <button type="button" className="pill" disabled={submitting} onClick={() => switchAuth('signup')}>Create account</button>
                </>
              ) : (
                <>
                  <button type="submit" className="pill bright" disabled={submitting}>{submitting ? "Memproses…" : "Create account"}</button>
                  <button type="button" className="pill" disabled={submitting} onClick={() => switchAuth('signin')}>Sign in</button>
                </>
              )}
              <button type="button" className="pill" onClick={cancelChat}>Cancel</button>
            </form>
          )}
        </Modal>
      )}
    </section>
  )
}
