import test from 'node:test'
import assert from 'node:assert/strict'
import { queueFor, clock, audioType } from '../src/utils/music.ts'
import { readRoute, pageLink } from '../src/utils/catalog.ts'

test('music deep link and navigation',()=>{
  const options={proProjects:[],proFilters:[],allowDemo:false}
  assert.equal(readRoute(pageLink('music'),options).page,'music')
  assert.equal(readRoute('#/music?mode=demo',options).page,'music')
})
test('filter by artist and genre without mutating the public order',()=>{
  const list=[{title:'Zulu',artist:'RT',genre:'Jazz',position:1,created_at:'2025'},
    {title:'Ace',artist:'FN',genre:'Indie',position:2,created_at:'2026'}]
  assert.deepEqual(queueFor(list,' rt ','Jazz','name'),[list[0]])
  assert.equal(queueFor(list,'','Jazz','order').length,1)
  assert.equal(queueFor(list,'','','name')[0],list[1])
  assert.equal(queueFor(list,'','','latest')[0],list[1])
  assert.equal(list[0].title,'Zulu')
  assert.equal(queueFor(list,'no match','','order').length,0)
})
test('audio metadata, limits and duration',()=>{
  assert.equal(clock(65),'1:05')
  assert.equal(clock(NaN),'0:00')
  assert.equal(audioType({name:'log.MP3',size:2048}).mime,'audio/mpeg')
  for(const [name,size] of [['track.exe',1024],['test.wav',0],['big.ogg',26214401]]) {
    assert.throws(()=>audioType({name,size}))
  }
})
