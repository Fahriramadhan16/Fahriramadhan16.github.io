import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolveConfig } from 'vite'

const urlName = 'VITE_SUPABASE_URL'
const keyName = 'VITE_SUPABASE_ANON_KEY'
const config = JSON.parse(readFileSync(new URL('../config/chat.public.json', import.meta.url), 'utf8'))
test('Pages has a publishable Chat configuration in a clean checkout', async () => {
  assert.deepEqual(Object.keys(config).sort(), ['publishableKey', 'url'])
  assert.match(config.url, /^https:\/\/[a-z0-9]{20}\.supabase\.co$/)
  assert.match(config.publishableKey, /^sb_publishable_[a-zA-Z0-9_-]{20,}$/)
  const resolved = await resolveConfig({mode: 'production', logLevel:'silent'}, 'build')
  const fields = resolved.define ?? {}
  assert.ok(fields['import.meta.env.' + urlName])
  assert.ok(fields['import.meta.env.' + keyName])
})
test('Pages refuses partial config and credentials unsuitable for a browser', async () => {
  const saved = [process.env[urlName],process.env[keyName]]
  try {
    for (const [url, key] of [['',config.publishableKey],[config.url,''],[config.url,'invalid'],['http://localhost', config.publishableKey]]) {
      process.env[urlName] = url
      process.env[keyName] = key
      await assert.rejects(resolveConfig({mode: 'production', logLevel:'silent'},'build'), /Invalid public Chat config/)
    }
  } finally {
    for(const [index,name] of [urlName,keyName].entries()){
      if(saved[index] == null) delete process.env[name]
      else process.env[name] = saved[index]
    }
  }
})
