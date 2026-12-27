import type {
  WhisperAdminPage,
  WhisperInboxFilter,
  WhisperMessage,
  WhisperSendResult,
} from '../types/index.ts'
import { noteLimit, sanitizeNotePreview, validNote } from '../utils/catalog.ts'

export interface WhisperRepository {
  readonly mode: 'mock' | 'supabase-stub'
  readonly isSimulated: boolean
  sendNote(rawBody: string, options?: { simulateFailure?: boolean }): Promise<WhisperSendResult>
  listInbox(options: {
    page: number
    pageSize: number
    filter: WhisperInboxFilter
    search?: string
    simulateFailure?: boolean
  }): Promise<WhisperAdminPage>
  setReadStatus(id: string, isRead: boolean): Promise<boolean>
  deleteMessage(id: string): Promise<boolean>
}

export function createMockWhisperRepository(
  delayMs = 240,
  seedMessages: readonly WhisperMessage[] = [],
): WhisperRepository {
  let messages: WhisperMessage[] = seedMessages.map((m) => ({ ...m }))
  let inFlight = false
  let seq = 1

  const wait = () =>
    delayMs > 0 ? new Promise<void>((resolve) => setTimeout(resolve, delayMs)) : Promise.resolve()

  return {
    mode: 'mock',
    isSimulated: true,
    async sendNote(rawBody, options) {
      if (inFlight) {
        return {
          ok: false,
          code: 'IN_FLIGHT',
          message: 'A preview submission is already in progress.',
        }
      }
      if (!validNote(rawBody)) {
        return {
          ok: false,
          code: 'INVALID_NOTE',
          message: `Please enter between 1 and ${noteLimit} characters.`,
        }
      }
      inFlight = true
      try {
        await wait()
        if (options?.simulateFailure) {
          return {
            ok: false,
            code: 'NETWORK_ERROR',
            message: 'Simulated connection error. Your draft is still safe to retry.',
          }
        }
        // User-entered drafts are NEVER persisted to localStorage, URL, logs, or inbox arrays.
        void sanitizeNotePreview(rawBody)
        return {
          ok: true,
          simulated: true,
          id: 'preview-' + seq++,
          createdAt: new Date().toISOString(),
          message: 'Local preview complete. No message was sent or saved.',
        }
      } finally {
        inFlight = false
      }
    },

    async listInbox({ page, pageSize, filter, search = '', simulateFailure = false }) {
      await wait()
      if (simulateFailure) {
        throw new Error('Simulated inbox load error. Click Retry to recover.')
      }
      const q = search.trim().toLowerCase()
      const safePageSize = Math.max(1, Math.min(25, pageSize))
      const filtered = messages.filter((m) => {
        const matchesStatus =
          filter === 'all' ? true : filter === 'unread' ? !m.isRead : m.isRead
        const matchesSearch =
          !q || m.body.toLowerCase().includes(q) || m.id.toLowerCase().includes(q)
        return matchesStatus && matchesSearch
      })
      const total = filtered.length
      const totalPages = Math.max(1, Math.ceil(total / safePageSize))
      const safePage = Math.max(1, Math.min(totalPages, page))
      const start = (safePage - 1) * safePageSize
      const readCount = messages.filter((m) => m.isRead).length
      return {
        items: filtered.slice(start, start + safePageSize).map((m) => ({ ...m })),
        total,
        page: safePage,
        pageSize: safePageSize,
        totalPages,
        unreadCount: messages.length - readCount,
        readCount,
        allTotal: messages.length,
      }
    },

    async setReadStatus(id, isRead) {
      let found = false
      messages = messages.map((m) => {
        if (m.id === id) {
          found = true
          return { ...m, isRead }
        }
        return m
      })
      return found
    },

    async deleteMessage(id) {
      const before = messages.length
      messages = messages.filter((m) => m.id !== id)
      return messages.length < before
    },
  }
}

/**
 * Placeholder repository for future Supabase integration.
 * Inspect Fahriramadhan16/whisper schema before implementing queries.
 */
export function createSupabaseWhisperStub(): WhisperRepository {
  return {
    mode: 'supabase-stub',
    isSimulated: true,
    async sendNote() {
      return {
        ok: false,
        code: 'NETWORK_ERROR',
        message: 'Supabase backend is not configured in this build.',
      }
    },
    async listInbox({ page, pageSize }) {
      return {
        items: [],
        total: 0,
        page,
        pageSize,
        totalPages: 1,
        unreadCount: 0,
        readCount: 0,
        allTotal: 0,
      }
    },
    async setReadStatus() {
      return false
    },
    async deleteMessage() {
      return false
    },
  }
}

export const defaultWhisperRepository = createMockWhisperRepository(220)
