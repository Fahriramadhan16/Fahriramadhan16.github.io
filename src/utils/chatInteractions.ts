import type { KeyboardEvent } from 'react'

export function composerKey(event: KeyboardEvent<HTMLTextAreaElement>) {
  if (event.key !== 'Enter' || event.shiftKey || event.ctrlKey || event.altKey ||
      event.metaKey || event.nativeEvent.isComposing || event.keyCode === 229) return
  const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    matchMedia('(pointer: coarse)').matches ||
    (navigator.maxTouchPoints > 1 && navigator.platform === 'MacIntel')
  if (mobile) return
  event.preventDefault()
  if (!event.repeat) event.currentTarget.form?.requestSubmit()
}

export type PeerState = { peer_username: string | null; read_at: string | null; read_id: string | null }

// Compare Postgres timestamps without losing the microseconds within a millisecond.
function micros(value: string) {
  const tail = (value.match(/\.(\d+)/)?.[1] ?? '').padEnd(6, '0')
  return Date.parse(value) * 1000 + Number(tail.slice(3, 6))
}

export function seenByPeer(peer: PeerState | null, sent: string, id: string) {
  if (!peer?.read_at || !peer.read_id) return false
  const delta = micros(peer.read_at) - micros(sent)
  return delta > 0 || (delta === 0 && id <= peer.read_id)
}
