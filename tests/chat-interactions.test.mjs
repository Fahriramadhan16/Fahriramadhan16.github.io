import test from 'node:test'
import assert from 'node:assert/strict'
import { seenByPeer, composerKey } from '../src/utils/chatInteractions.ts'
import { synthesize } from '../src/services/audio.ts'

test('read receipts compare both microseconds and id in the active room', () => {
  const time = '2026-01-01T00:00:01.010105Z'
  const peer = {read_id:'b',read_at:time}
  assert.equal(seenByPeer(null,time,'a'),false)
  assert.equal(seenByPeer(peer,time,'b'),true)
  assert.equal(seenByPeer(peer,time,'c'),false)
  assert.equal(seenByPeer(peer,'2026-01-01T00:00:01.010106Z','a'),false)
  assert.equal(seenByPeer(peer,'2026-01-01T07:00:01.010104+07:00','z'),true)
})

test('desktop Enter submits once, mobile, multiline and IME keep editing', () => {
  const original = globalThis.matchMedia
  let coarse = false
  let sent = 0
  globalThis.matchMedia = () => ({matches:coarse})
  try {
    const event = {key:'Enter',nativeEvent:{},preventDefault(){},
      currentTarget:{form:{requestSubmit(){sent++}}}}
    composerKey(event)
    assert.equal(sent,1)
    for (const extra of [{shiftKey:true},{repeat:true},{keyCode:229},{nativeEvent:{isComposing:true}}]) {
      composerKey({...event,...extra})
    }
    coarse=true
    composerKey(event)
    assert.equal(sent,1)
  } finally {
    if (original) globalThis.matchMedia=original
    else delete globalThis.matchMedia
  }
})

test('incoming bell is distinct from a tap, finite, unclipped and fades out', () => {
  const bell = synthesize(44100,'chatBell')
  assert.ok(bell.length > synthesize(44100,'tap').length)
  assert.ok(bell.some(x=>Math.abs(x)>0.1))
  assert.ok(bell.every(x=>Number.isFinite(x) && Math.abs(x)<1))
  assert.equal(Math.abs(bell.at(-1)),0)
})
