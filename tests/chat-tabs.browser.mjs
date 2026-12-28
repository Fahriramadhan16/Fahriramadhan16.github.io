// Run with Playwright and Chromium against a local production build on port 4275.
// All auth, message and read requests are handled in memory by these fixtures.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { chromium } from 'playwright'

const root = 'http://127.0.0.1:4275'
const config = JSON.parse(fs.readFileSync('config/chat.public.json', 'utf8'))
const b = await chromium.launch()
try {
  const ctx = await b.newContext({viewport:{width:1280,height:820}})
  const messages = []
  const seen = {}
  const errors = []
  await ctx.routeWebSocket('**/*', () => {})
  await ctx.route('**/*', async route => {
    const request = route.request()
    const url = new URL(request.url())
    if (url.origin === root) return route.continue()
    if (url.origin !== config.url) return route.abort()
    const action = url.pathname.split('/').at(-1)
    const json = data => route.fulfill({status:200,json:data})
    const args = request.postDataJSON() ?? {}
    if (action === 'token') {
      const id = args.email.split('@')[0]
      return json({access_token:'fixture-'+id,refresh_token:'mock',token_type:'bearer',
        expires_in:3600,user:{id,email:args.email,user_metadata:{chat_username:id}}})
    }
    const id = request.headers().authorization?.split('fixture-')[1]
    if (!['ownerqa','guestqa'].includes(id)) return route.fulfill({status:401})
    const admin = id === 'ownerqa'
    const other = admin ? 'guestqa' : 'ownerqa'
    if(action==='chat_my_role') return json(admin?'admin':'visitor')
    if(action==='chat_profile_self') return json({username:id,display_name:id})
    if(action==='chat_open_conversation') return json('room')
    if(action==='chat_inbox') return json(['ownerqa','guestqa'].map(visitor=>({
      visitor_id:visitor,conversation_id:visitor==='guestqa'?'room':'self',
      visitor_username:visitor,visitor_display_name:visitor,visitor_avatar_color:'#046ab0',
      unread_count:0,preview:'QA',last_activity_at:messages.at(-1)?.created_at
    })))
    if(action==='chat_send_message'){
      assert.equal(args.p_conversation_id,'room')
      const m={id:'m'+messages.length,client_message_id:args.p_client_message_id,
        sender_id:id,conversation_id:'room',body:args.p_body,created_at:new Date().toISOString()}
      messages.push(m)
      return json(m)
    }
    if(action==='chat_messages') return json([...messages].reverse())
    if(action==='chat_mark_read'){
      seen[id]=messages.find(m=>m.id===args.p_message_id)
      return json(null)
    }
    if(action==='chat_peer_state')return json([{peer_username:other,
      read_at:seen[other]?.created_at,read_id:seen[other]?.id}])
    if(action==='logout') return route.fulfill({status:204})
    return json({})
  })
  const login = async id => {
    const page=await ctx.newPage()
    page.setDefaultTimeout(6500)
    page.on('pageerror',err=>errors.push(err.name))
    await page.goto(root+'/#/chat')
    await page.locator('input[type=email]').fill(id+'@gmail.com')
    await page.locator('input[type=password]').fill('mock-pass-qa-only')
    await page.getByRole('button',{name:'Sign in',exact:true}).click()
    await page.locator('.chat-account strong').filter({hasText:id}).waitFor()
    return page
  }
  const send = async (page,body) => {
    await page.bringToFront()
    await page.locator('textarea').fill(body)
    await page.locator('textarea').press('Enter')
    await page.locator('.chat-bubble.own button[aria-label="Hapus pesan"]').waitFor()
  }
  const visitor=await login('guestqa')
  const admin=await login('ownerqa')
  await admin.locator('.chat-inbox-row').first().waitFor()
  assert.equal(await admin.locator('.chat-inbox-row').count(),1)
  await send(visitor,'from guest')
  await admin.bringToFront()
  await admin.locator('.chat-inbox-row').click()
  await admin.getByText('from guest',{exact:true}).waitFor()
  await send(admin,'from owner')
  await visitor.bringToFront()
  await visitor.getByText('from owner',{exact:true}).waitFor({timeout:19000})
  assert.deepEqual(messages.map(m=>m.sender_id),['guestqa','ownerqa'])
  for (const [page,text] of [[visitor,'from guest'],[admin,'from owner']]) {
    assert.equal(await page.locator('.chat-bubble.own > span').innerText(),text)
    assert.equal(await page.locator('.chat-bubble:not(.own) button').count(),0)
    await page.locator('.chat-seen').waitFor({timeout:12000})
  }
  console.log('TWO_TAB_RECEIPT_PASS')
  await visitor.reload()
  await visitor.locator('.chat-account strong').filter({hasText:'guestqa'}).waitFor()
  await visitor.getByRole('button',{name:'Uji bel'}).click()
  await visitor.getByText(/Bel diuji/).waitFor()
  await visitor.getByRole('button',{name:'Logout'}).click()
  await visitor.locator('input[type=email]').waitFor()
  await admin.reload()
  await admin.locator('.chat-account strong').filter({hasText:'ownerqa'}).waitFor()
  assert.deepEqual(errors,[])
  console.log('RELOAD_LOGOUT_BELL_PASS')
} finally { await b.close() }
