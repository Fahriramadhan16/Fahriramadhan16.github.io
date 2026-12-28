import {test} from 'node:test'
import assert from 'node:assert/strict'
import { activeLine, parseLrc, timestamp } from '../src/utils/lyrics.ts'
test('enhanced LRC, offsets, repeated timestamps and centisecond carry',()=>{
  const data=parseLrc('[offset:-100]\n[00:01.00][00:03.00]a <00:01.50>b\n[00:00]x')
  assert.equal(data.length,3)
  assert.equal(data[1].text,'a b')
  assert.equal(data[2].parts[1].at,3.4)
  assert.equal(activeLine(data,.89),0)
  assert.equal(activeLine(data,.9),1)
  assert.equal(timestamp(59.999),'[01:00.00]')
  assert.equal(activeLine([],0),-1)
  assert.deepEqual(parseLrc('[00:60]x\n[ti:test]\n[00:20]'),[])
})
