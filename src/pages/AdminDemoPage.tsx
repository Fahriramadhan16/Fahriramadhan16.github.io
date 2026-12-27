import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  AlertCircle,
  ArrowLeft,
  Award,
  CheckCheck,
  FolderClosed,
  Image as GalleryIcon,
  Loader2,
  LogOut,
  Mail,
  MailOpen,
  RotateCcw,
  Search,
  ShieldAlert,
  Trash2,
} from 'lucide-react'
import { createMockWhisperRepository } from '../services/whisper'
import { INITIAL_SYNTHETIC_MESSAGES } from '../data/demoInbox'
import { soundService } from '../services/audio'
import type {
  Certification,
  GalleryItem,
  Project,
  WhisperAdminPage,
  WhisperInboxFilter,
  WhisperMessage,
} from '../types'

const adminRepo = createMockWhisperRepository(120, INITIAL_SYNTHETIC_MESSAGES)

type AdminTab = 'overview' | 'inbox' | 'projects' | 'gallery' | 'certs'

export function AdminDemoPage({
  projects,
  galleryItems,
  certifications,
  onExit,
}: {
  projects: Project[]
  galleryItems: GalleryItem[]
  certifications: Certification[]
  onExit: () => void
}) {
  const [tab, setTab] = useState<AdminTab>('overview')
  const [filter, setFilter] = useState<WhisperInboxFilter>('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [simulateError, setSimulateError] = useState(false)
  const [data, setData] = useState<WhisperAdminPage | null>(null)
  const [selected, setSelected] = useState<WhisperMessage | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [confirmGalleryId, setConfirmGalleryId] = useState<string | null>(null)
  const [notice, setNotice] = useState('')

  async function loadInbox(nextPage = page, nextFilter = filter, nextSearch = search, fail = simulateError) {
    setLoading(true)
    setError('')
    try {
      const res = await adminRepo.listInbox({
        page: nextPage,
        pageSize: 4,
        filter: nextFilter,
        search: nextSearch,
        simulateFailure: fail,
      })
      setData(res)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load synthetic inbox.')
      soundService.play('error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadInbox(page, filter, search, simulateError)
  }, [page, filter, search])

  async function toggleRead(item: WhisperMessage) {
    const ok = await adminRepo.setReadStatus(item.id, !item.isRead)
    if (ok) {
      const updated = { ...item, isRead: !item.isRead }
      setSelected((prev) => (prev?.id === item.id ? updated : prev))
      setNotice(`Simulated update: ${item.id} marked as ${updated.isRead ? 'read' : 'unread'}.`)
      await loadInbox(page, filter, search, false)
    }
  }

  async function handleDelete(id: string) {
    const ok = await adminRepo.deleteMessage(id)
    setConfirmDeleteId(null)
    if (ok) {
      if (selected?.id === id) setSelected(null)
      setNotice(`Simulated delete: ${id} removed from in-memory demo list.`)
      soundService.play('back')
      await loadInbox(1, filter, search, false)
      setPage(1)
    }
  }

  return (
    <>
      <div className="stripe" />
      <section className="admin-demo" aria-label="Whisper Admin Demo">
        <div className="bar crumb-inline">
          <button type="button" className="pill" data-back onClick={onExit}>
            <ArrowLeft size={15} /> Exit Admin Demo
          </button>
          <span className="status-chip demo">Simulated · Excluded from Public Build</span>
        </div>

        <div className="callout warn" role="note">
          <ShieldAlert size={18} aria-hidden="true" />
          <div>
            <strong>Isolated Admin Demo (synthetic messages only)</strong>
            <p>
              Demonstrates repository-backed inbox management, search, filtering, pagination,
              loading/empty/error states, and read-only content managers. Not production auth and
              never connected to Supabase.
            </p>
          </div>
        </div>

        <div className="bar admin-header">
          <h2>Admin Demo Workspace</h2>
          <button type="button" className="pill" data-back onClick={onExit}>
            <LogOut size={15} /> Simulate logout
          </button>
        </div>

        {notice && (
          <div className="admin-notice" role="status">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice('')} aria-label="Dismiss notice">
              ×
            </button>
          </div>
        )}

        <div className="filters" role="group" aria-label="Admin sections">
          {(
            [
              ['overview', 'Overview', undefined],
              ['inbox', 'Inbox', data?.unreadCount ?? 0],
              ['projects', 'Projects', projects.length],
              ['gallery', 'Gallery', galleryItems.length],
              ['certs', 'Certificates', certifications.length],
            ] as const
          ).map(([id, label, count]) => (
            <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}>
              {label} {count !== undefined && <span>{count}</span>}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {tab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="admin-panel"
            >
              <div className="kpi-grid">
                <div className="kpi-card">
                  <span>Total Messages</span>
                  <strong>{data?.allTotal ?? 0}</strong>
                </div>
                <div className="kpi-card warn">
                  <span>Unread</span>
                  <strong>{data?.unreadCount ?? 0}</strong>
                </div>
                <div className="kpi-card ok">
                  <span>Read</span>
                  <strong>{data?.readCount ?? 0}</strong>
                </div>
                <div className="kpi-card">
                  <span>Projects</span>
                  <strong>{projects.length}</strong>
                </div>
                <div className="kpi-card">
                  <span>Gallery Assets</span>
                  <strong>{galleryItems.length}</strong>
                </div>
                <div className="kpi-card">
                  <span>Certificates</span>
                  <strong>{certifications.length}</strong>
                </div>
              </div>
              <div className="admin-note-box">
                <strong>Integration Ready (Repository Pattern)</strong>
                <p>
                  All inbox queries flow through <code>WhisperRepository</code> in{' '}
                  <code>src/services/whisper.ts</code>. Once the legacy Whisper repository and
                  staging Supabase RLS policies are verified, swap the mock repository for the
                  real adapter without changing UI components.
                </p>
              </div>
            </motion.div>
          )}

          {tab === 'inbox' && (
            <motion.div
              key="inbox"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="admin-panel"
            >
              <div className="admin-toolbar">
                <label className="search-box">
                  <Search size={15} aria-hidden="true" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value)
                      setPage(1)
                      setSelected(null)
                    }}
                    placeholder="Search synthetic messages..."
                    aria-label="Search synthetic messages"
                  />
                </label>

                <label className="qa-check inline-qa">
                  <input
                    type="checkbox"
                    checked={simulateError}
                    onChange={(e) => {
                      const next = e.target.checked
                      setSimulateError(next)
                      void loadInbox(page, filter, search, next)
                    }}
                  />
                  <span>Simulate error</span>
                </label>
              </div>

              <div className="filters" role="group" aria-label="Filter inbox messages">
                {(['all', 'unread', 'read'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={filter === f}
                    onClick={() => {
                      setFilter(f)
                      setPage(1)
                      setSelected(null)
                    }}
                  >
                    {f[0].toUpperCase() + f.slice(1)}
                  </button>
                ))}
              </div>

              {loading ? (
                <div className="empty-state loading-row">
                  <Loader2 size={16} className="spin" aria-hidden="true" />
                  <span>Loading synthetic inbox...</span>
                </div>
              ) : error ? (
                <div className="whisper-error" role="alert">
                  <AlertCircle size={16} aria-hidden="true" />
                  <span>{error}</span>
                  <button
                    type="button"
                    className="pill"
                    onClick={() => {
                      setSimulateError(false)
                      void loadInbox(page, filter, search, false)
                    }}
                  >
                    <RotateCcw size={14} /> Retry
                  </button>
                </div>
              ) : data && data.items.length > 0 ? (
                <ul className="inbox-list">
                  {data.items.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={'inbox-row' + (selected?.id === item.id ? ' selected' : '')}
                        onClick={() => setSelected(item)}
                      >
                        <span className="inbox-icon" aria-hidden="true">
                          {item.isRead ? <MailOpen size={16} /> : <Mail size={16} />}
                        </span>
                        <span className="inbox-copy">
                          <span className="inbox-preview">{item.body}</span>
                          <small>
                            {item.id} · {item.isRead ? 'Read' : 'Unread'} ·{' '}
                            {item.createdAt.slice(0, 10)}
                          </small>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="empty-state">No synthetic messages match your current search/filter.</p>
              )}

              {data && !loading && !error && data.totalPages > 1 && (
                <div className="bar pagination">
                  <button
                    type="button"
                    className="pill"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </button>
                  <span>
                    Page {data.page} of {data.totalPages} ({data.total} items)
                  </span>
                  <button
                    type="button"
                    className="pill"
                    disabled={page >= data.totalPages}
                    onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                  >
                    Next
                  </button>
                </div>
              )}

              {selected && (
                <div className="detail-card" role="region" aria-label="Selected synthetic message">
                  <div className="bar">
                    <strong>{selected.id} (synthetic)</strong>
                    <div className="confirm-inline">
                      <button
                        type="button"
                        className="pill bright"
                        onClick={() => void toggleRead(selected)}
                      >
                        <CheckCheck size={15} />
                        {selected.isRead ? 'Mark as unread' : 'Mark as read'}
                      </button>
                      {confirmDeleteId === selected.id ? (
                        <>
                          <button
                            type="button"
                            className="pill"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            className="pill danger-pill"
                            onClick={() => void handleDelete(selected.id)}
                          >
                            Confirm delete
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="pill"
                          onClick={() => setConfirmDeleteId(selected.id)}
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="safe-note">{selected.body}</p>
                  <small>Plain text render only · Created {selected.createdAt}</small>
                </div>
              )}
            </motion.div>
          )}

          {tab === 'projects' && (
            <motion.div
              key="projects"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="admin-panel"
            >
              <p className="muted-copy">
                Simulated project manager view. Real editing lives in{' '}
                <code>src/data/projects.ts</code>.
              </p>
              <ul className="admin-gallery-list">
                {projects.map((p) => (
                  <li key={p.slug} className="admin-gallery-row">
                    <FolderClosed size={16} aria-hidden="true" />
                    <div>
                      <strong>{p.name}</strong>
                      <small>
                        {p.status} · {p.media.length} mockups/media · {p.groups.join(', ')}
                      </small>
                    </div>
                    <span className="status-chip draft">{p.status}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          )}

          {tab === 'gallery' && (
            <motion.div
              key="gallery"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="admin-panel"
            >
              <p className="muted-copy">
                Simulated gallery metadata manager (order, alt text, delete confirmation). No files
                are uploaded or deleted.
              </p>
              <ul className="admin-gallery-list">
                {galleryItems.map((item, idx) => (
                  <li key={item.id} className="admin-gallery-row">
                    <GalleryIcon size={16} aria-hidden="true" />
                    <span className="order-badge">#{idx + 1}</span>
                    <div>
                      <strong>{item.caption}</strong>
                      <small>
                        {item.category} · Alt: {item.alt}
                      </small>
                    </div>
                    {confirmGalleryId === item.id ? (
                      <div className="confirm-inline">
                        <button
                          type="button"
                          className="pill"
                          onClick={() => setConfirmGalleryId(null)}
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          className="pill bright"
                          onClick={() => {
                            setConfirmGalleryId(null)
                            setNotice(`Simulated gallery delete check passed for "${item.caption}".`)
                          }}
                        >
                          Demo only
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="pill"
                        onClick={() => setConfirmGalleryId(item.id)}
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </motion.div>
          )}

          {tab === 'certs' && (
            <motion.div
              key="certs"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="admin-panel"
            >
              <p className="muted-copy">
                Simulated certificate manager. Verified CV entries are shown without fabricated
                credential IDs; template items stay excluded from public builds.
              </p>
              <ul className="admin-gallery-list">
                {certifications.map((c) => (
                  <li key={c.id} className="admin-gallery-row">
                    <Award size={16} aria-hidden="true" />
                    <div>
                      <strong>{c.name}</strong>
                      <small>
                        {c.issuer} · {c.issueDate} · {c.category}
                      </small>
                    </div>
                    <span className={'status-chip ' + c.status}>{c.status}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </>
  )
}
