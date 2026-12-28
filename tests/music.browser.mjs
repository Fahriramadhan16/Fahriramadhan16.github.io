// Optional browser QA with Playwright, an isolated static build and silent WAV data.
// Run against the production build served on http://127.0.0.1:4275.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const root='http://127.0.0.1:4275'
const project=JSON.parse(fs.readFileSync('config/chat.public.json')).url
const wav=Buffer.alloc(44+80000)
wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8)
wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22)
wav.writeUInt32LE(8000,24);wav.writeUInt32LE(16000,28);wav.writeUInt16LE(2,32)
wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(80000,40)
const b=await chromium.launch()
try {
  const page=await b.newPage()
  page.setDefaultTimeout(8000)
  const issues=[]
  page.on('pageerror',err=>issues.push(err.name))
  let catalog=[],uploads=0
  const fixture=(title,genre,i)=>({id:'item'+i,title,genre,position:i,artist:'Fahri QA',object_name:i+'.wav',seconds:5,created_at:'2026-01-0'+i})
  await page.routeWebSocket('**/*',()=>{})
  await page.route('**/*',async r=>{
    const req=r.request(), url=new URL(req.url())
    if(url.origin===root)return r.continue()
    if(url.origin!==project)return r.abort()
    const last=url.pathname.split('/').at(-1)
    const json=data=>r.fulfill({status:200,json:data})
    if(last==='music_tracks')return json(catalog)
    if(last==='token')return json({user:{id:'owner',email:'qa@example.invalid',user_metadata:{}},access_token:'mock-token',refresh_token:'mock',expires_in:3600,token_type:'bearer'})
    if(last==='chat_my_role')return json('admin')
    if(last==='chat_profile_self')return json({username:'ownerqa',display_name:'ownerqa'})
    if(last==='chat_inbox')return json([])
    if(last==='music_move'){
      const arg=req.postDataJSON()
      const at=catalog.findIndex(x=>x.id===arg.p_track)
      catalog.splice(arg.p_target-1,0,...catalog.splice(at,1))
      catalog.forEach((x,i)=>{x.position=i+1})
      return json(null)
    }
    if(last==='music_publish'){
      const obj=req.postDataJSON()
      assert.equal(obj.p_seconds,5)
      catalog.push(fixture(obj.p_title,obj.p_genre,3))
      return json('item3')
    }
    if(url.pathname.includes('/storage/v1/object/public/fahri-music/'))
      return r.fulfill({status:200,contentType:'audio/wav',body:wav})
    if(req.method()==='POST' && url.pathname.includes('/storage/v1/object/fahri-music/')){
      uploads++;return json({Key:'test'})
    }
    return json({})
  })
  const btn=name=>page.getByRole('button',{name,exact:true})
  await page.goto(root+'/#/music')
  await page.getByText('Belum ada lagu').waitFor()
  assert.equal(await btn('Tambah musik').count(),0)
  catalog=[fixture('Alpha','Indie',1),fixture('Beta','Jazz',2)]
  await btn('Muat ulang daftar').click()
  await btn('Putar Alpha').waitFor()
  for(const width of [320,360,390,768,1440]){
    await page.setViewportSize({width,height:800})
    await page.waitForTimeout(300)
    const fit=await page.evaluate(()=>{
      const tab=document.querySelector('nav [aria-current] b')
      return [document.documentElement.scrollWidth-innerWidth,tab.scrollWidth-tab.clientWidth]
    })
    console.log('FIT',width,fit)
    assert.ok(fit[0]<=1 && fit[1]<=2)
  }
  await page.setViewportSize({width:360,height:720})
  await page.getByLabel('Cari lagu atau artis').fill('missing')
  await btn('Hapus filter').click()
  await page.getByLabel('Genre',{exact:true}).selectOption('Jazz')
  assert.equal(await page.locator('.mu-song').count(),1)
  await page.getByLabel('Genre',{exact:true}).selectOption('')
  await btn('Putar Alpha').click()
  await btn('Jeda').waitFor()
  await btn('Berikutnya').click()
  await btn('Jeda Beta').waitFor()
  await btn('Jeda').click()
  await btn('Ulangi lagu').click()
  assert.equal(await page.locator('audio').evaluate(a=>a.loop),true)
  await btn('Bisukan').click()
  assert.equal(await page.locator('audio').evaluate(a=>a.muted),true)
  await page.getByLabel('Posisi pemutaran').press('End')
  await page.getByLabel('Volume musik').press('Home')
  await page.getByLabel('Volume musik').press('End')
  assert.equal(await page.locator('audio').evaluate(a=>a.volume),1)
  await page.getByRole('link',{name:'Login admin'}).click()
  await page.locator('input[type=email]').fill('qaowner@gmail.com')
  await page.locator('input[type=password]').fill('qa-fixture-1000')
  await btn('Sign in').click()
  await btn('Atur urutan').click()
  await btn('Naikkan Beta').click()
  await page.getByText('Urutan putar disimpan.').waitFor()
  await page.locator('.mu-song').first().filter({hasText:'Beta'}).waitFor()
  await btn('Selesai').click()
  await btn('Tambah musik').click()
  await page.locator('[name=title]').waitFor()
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
  await page.locator('[name=title]').fill('Gamma')
  await page.locator('[name=artist]').fill('Test')
  await page.locator('[name=genre]').fill('Jazz')
  await page.locator('input[type=file]').setInputFiles({name:'empty.wav',mimeType:'audio/wav',buffer:wav})
  await page.locator('.mu-consent input').check()
  await btn('Unggah dan terbitkan').click()
  await btn('Putar Gamma').waitFor()
  assert.equal(uploads,1)
  assert.deepEqual(issues,[])
  console.log('MUSIC_FLOW_OK')
}finally{await b.close()}
