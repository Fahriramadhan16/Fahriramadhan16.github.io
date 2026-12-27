import type { WhisperMessage } from '../types/index.ts'

// Synthetic demo messages strictly for isolated Admin Demo UI preview.
// Excluded automatically from public builds via __ENABLE_DEMO__.
export const INITIAL_SYNTHETIC_MESSAGES: WhisperMessage[] = [
  {
    id: 'syn-001',
    body: 'Synthetic note: Curious how you handled the tenure calculation edge case in the Employee Management System.',
    createdAt: '2026-12-26T09:14:00.000Z',
    isRead: false,
    isSynthetic: true,
  },
  {
    id: 'syn-002',
    body: 'Synthetic note: Clean dark/light toggle and calm typography. The bespoke SQL ERD mockup is super clear.',
    createdAt: '2026-12-25T16:40:00.000Z',
    isRead: false,
    isSynthetic: true,
  },
  {
    id: 'syn-003',
    body: 'Synthetic note: Trigger-based overlap checks in CS50 SQL are a great practical example for industrial operations.',
    createdAt: '2026-12-24T11:22:00.000Z',
    isRead: true,
    isSynthetic: true,
  },
  {
    id: 'syn-004',
    body: 'Synthetic note: Nice touch adding a Test Sound button and volume slider right inside Settings.',
    createdAt: '2026-12-23T08:05:00.000Z',
    isRead: false,
    isSynthetic: true,
  },
  {
    id: 'syn-005',
    body: 'Synthetic note: Good call labeling Mount Dempo 1.35× vertical exaggeration explicitly.',
    createdAt: '2026-12-21T19:50:00.000Z',
    isRead: true,
    isSynthetic: true,
  },
  {
    id: 'syn-006',
    body: 'Synthetic note: Keyboard navigation across filter chips, gallery lightbox, and modal Escape worked smoothly.',
    createdAt: '2026-12-20T14:10:00.000Z',
    isRead: true,
    isSynthetic: true,
  },
  {
    id: 'syn-007',
    body: 'Synthetic note: Testing pagination page 2 — verifies search, read/unread filters, and delete confirmation.',
    createdAt: '2026-12-19T07:30:00.000Z',
    isRead: false,
    isSynthetic: true,
  },
]
