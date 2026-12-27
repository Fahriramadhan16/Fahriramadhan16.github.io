import { useEffect, useRef, useState } from 'react'
import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js'
import { ArrowLeft, LogOut, Send, Settings, UserRound } from 'lucide-react'
import { profileConfig } from '../config/site'
import { Modal } from '../components/MediaViewer'

type ChatMessage = {
  id: string
  body: string
  sender_id: string
  created_at: string
  client_message_id: string
}

type AuthMode = 'signin' | 'signup' | 'verify'

function chatClient(): SupabaseClient | null {
  const url = import.meta.env.VITE_SUPABASE_URL
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) return null
  return createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } })
}

export function ChatPage() {
  const [client] = useState(chatClient)
  const [user, setUser] = useState<User | null>(null)
  const [role, setRole] = useState<'visitor' | 'admin' | null>(null)
  const [loading, setLoading] = useState(true)
  const [authOpen, setAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState<AuthMode>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [conversationId, setConversationId] = useState('')
  const threadRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!client) {
      setLoading(false)
      setAuthOpen(true)
      return
    }
    let active = true
    void client.auth.getSession().then(async ({ data }) => {
      if (!active) return
      setUser(data.session?.user ?? null)
      setLoading(false)
      if (!data.session?.user) setAuthOpen(true)
      else await loadAccount(data.session.user)
    })
    const { data } = client.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      setUser(session?.user ?? null)
      if (!session?.user) {
        setRole(null)
        setMessages([])
        setConversationId('')
        setAuthOpen(true)
      }
    })
    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [client])

  async function loadAccount(sessionUser: User) {
    if (!client) return
    const { data, error: roleError } = await client.rpc('chat_my_role')
    if (roleError) {
      setError(roleError.message)
      return
    }
    const nextRole = data === 'admin' ? 'admin' : 'visitor'
    setRole(nextRole)
    setAuthOpen(false)
    if (nextRole === 'visitor') {
      await openVisitorConversation()
    }
  }

  async function openVisitorConversation() {
    if (!client) return
    const { data, error: rpcError } = await client.rpc('chat_open_conversation')
    if (rpcError) {
      setError(rpcError.message)
      return
    }
    const id = String(data)
    setConversationId(id)
    await loadMessages(id)
  }

  async function loadMessages(id: string) {
    if (!client) return
    const { data, error: queryError } = await client
      .from('chat_messages')
      .select('id,body,sender_id,created_at,client_message_id')
      .eq('conversation_id', id)
      .order('created_at', { ascending: true })
      .limit(30)
    if (queryError) setError(queryError.message)
    else setMessages((data ?? []) as ChatMessage[])
  }

  async function signIn() {
    if (!client) return
    setError('')
    setLoading(true)
    const { data, error: signError } = await client.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    })
    setLoading(false)
    if (signError) {
      setError('Email atau password tidak valid.')
      return
    }
    if (data.user) await loadAccount(data.user)
  }

  async function signUp() {
    if (!client) return
    setError('')
    const normalizedEmail = email.trim().toLowerCase()
    if (!normalizedEmail.endsWith('@gmail.com')) {
      setError('Gunakan alamat Gmail dengan domain tepat gmail.com.')
      return
    }
    if (!/^[A-Za-z0-9_]{3,24}$/.test(username.trim())) {
      setError('Username harus 3–24 karakter: huruf, angka, atau garis bawah.')
      return
    }
    if (password.length < 12) {
      setError('Password Chat minimal 12 karakter.')
      return
    }
    setLoading(true)
    const { error: signError } = await client.auth.signUp({
      email: normalizedEmail,
      password,
      options: { data: { chat_username: username.trim() } },
    })
    setLoading(false)
    if (signError) {
      setError('Pendaftaran tidak dapat diselesaikan.')
      return
    }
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
      setError('Kode salah, kedaluwarsa, atau tidak dapat digunakan.')
      return
    }
    if (data.user) await loadAccount(data.user)
  }

  async function resendOtp() {
    if (!client) return
    setError('')
    setNotice('')
    const { error: resendError } = await client.auth.resend({
      type: 'signup',
      email: email.trim().toLowerCase(),
    })
    if (resendError) setError('Pengiriman ulang dibatasi atau gagal.')
    else setNotice('Kode baru telah dikirim bila akun memenuhi syarat.')
  }

  async function sendMessage() {
    if (!client || !conversationId || !draft.trim()) return
    setError('')
    const body = draft.trim()
    const clientMessageId = crypto.randomUUID()
    setDraft('')
    setMessages((current) => [
      ...current,
      {
        id: clientMessageId,
        body,
        sender_id: user?.id ?? '',
        created_at: new Date().toISOString(),
        client_message_id: clientMessageId,
      },
    ])
    const { data, error: sendError } = await client.rpc('chat_send_message', {
      p_conversation_id: conversationId,
      p_client_message_id: clientMessageId,
      p_body: body,
    })
    if (sendError) {
      setError(sendError.message)
      setMessages((current) => current.filter((m) => m.id !== clientMessageId))
      setDraft(body)
    } else if (data) {
      setMessages((current) => {
        const confirmed = data as ChatMessage
        return current.map((m) => (m.id === clientMessageId ? confirmed : m))
      })
    }
  }

  async function logout() {
    setMessages([])
    setConversationId('')
    setRole(null)
    if (client) await client.auth.signOut()
  }

  useEffect(() => {
    const el = threadRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages])

  if (loading) {
    return (
      <section className="chat-page" aria-label="Chat" aria-busy="true">
        <div className="chat-status">Memeriksa sesi Chat…</div>
      </section>
    )
  }

  return (
    <section className="chat-page" aria-label="Chat">
      {!client ? (
        <div className="chat-unconfigured" role="note">
          <strong>Chat belum dikonfigurasi</strong>
          <p>Tambahkan publishable Supabase URL dan anon key untuk mengaktifkan autentikasi serta pesan privat.</p>
          <button type="button" className="pill" onClick={() => setAuthOpen(false)}>Kembali ke portofolio</button>
        </div>
      ) : user && role ? (
        <div className="chat-thread-shell">
          <header className="chat-thread-header">
            {role === 'admin' && (
              <button type="button" className="circle" aria-label="Back to inbox">
                <ArrowLeft size={18} />
              </button>
            )}
            <div className="chat-avatar">FR</div>
            <div className="chat-peer">
              <strong>{profileConfig.name}</strong>
              <span><b className="owner-dot" /> Pemilik</span>
            </div>
            <button type="button" className="circle" aria-label="Pengaturan akun">
              <Settings size={18} />
            </button>
            <button type="button" className="circle" aria-label="Logout" onClick={() => void logout()}>
              <LogOut size={18} />
            </button>
          </header>

          <div className="chat-thread" ref={threadRef}>
            {messages.length === 0 ? (
              <p className="chat-empty">Send your first message to Fahri</p>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={'chat-bubble' + (message.sender_id === user.id ? ' own' : '')}
                >
                  <span>{message.body}</span>
                  <time>{new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>
                </div>
              ))
            )}
          </div>

          {error && <div className="chat-error" role="alert">{error}</div>}
          <form
            className="chat-composer"
            onSubmit={(event) => {
              event.preventDefault()
              void sendMessage()
            }}
          >
            <textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Type a message..."
              rows={1}
              maxLength={2000}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey && matchMedia('(pointer: fine)').matches) {
                  event.preventDefault()
                  void sendMessage()
                }
              }}
            />
            <button type="submit" className="chat-send" aria-label="Send message" disabled={!draft.trim()}>
              <Send size={19} />
            </button>
          </form>
        </div>
      ) : null}

      {authOpen && (
        <Modal
          label={authMode === 'verify' ? 'Verify Gmail' : 'Chat with Fahri'}
          close={() => {
            setAuthOpen(false)
            history.replaceState(null, '', '#/projects')
            location.hash = '#/projects'
          }}
        >
          {!client ? (
            <div className="chat-auth">
              <p>Private chat requires a Supabase Chat project. The public portfolio remains available.</p>
            </div>
          ) : authMode === 'verify' ? (
            <form className="chat-auth" onSubmit={(event) => { event.preventDefault(); void verifyOtp() }}>
              <p>Masukkan enam digit yang dikirim ke Gmail Anda.</p>
              <label>
                Kode verifikasi
                <input inputMode="numeric" autoComplete="one-time-code" value={otp} maxLength={6} onChange={(event) => setOtp(event.target.value.replace(/\D/g, ''))} />
              </label>
              {notice && <p className="chat-notice" role="status">{notice}</p>}
              {error && <p className="chat-error" role="alert">{error}</p>}
              <button type="submit" className="pill bright" disabled={otp.length !== 6}>Verifikasi</button>
              <button type="button" className="pill" onClick={() => void resendOtp()}>Kirim ulang</button>
            </form>
          ) : (
            <form className="chat-auth" onSubmit={(event) => { event.preventDefault(); void (authMode === 'signin' ? signIn() : signUp()) }}>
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
                <input type="password" value={password} autoComplete={authMode === 'signin' ? 'current-password' : 'new-password'} onChange={(event) => setPassword(event.target.value)} />
              </label>
              <p className="chat-gmail-note">Gunakan Gmail <strong>@gmail.com</strong>. Tidak memakai password Google atau akses kotak masuk.</p>
              {error && <p className="chat-error" role="alert">{error}</p>}
              {authMode === 'signin' ? (
                <>
                  <button type="submit" className="pill bright">Sign in</button>
                  <button type="button" className="pill" onClick={() => { setError(''); setAuthMode('signup') }}>Create account</button>
                </>
              ) : (
                <>
                  <button type="submit" className="pill bright">Create account</button>
                  <button type="button" className="pill" onClick={() => { setError(''); setAuthMode('signin') }}>Sign in</button>
                </>
              )}
              <button type="button" className="pill" onClick={() => setAuthOpen(false)}>Cancel</button>
            </form>
          )}
        </Modal>
      )}
    </section>
  )
}
