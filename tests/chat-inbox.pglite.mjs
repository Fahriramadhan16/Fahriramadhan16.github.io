// Isolated regression test. No Supabase credentials or network access needed.
// From repo root, install the optional test dependency with
// npm install --no-save --package-lock=false @electric-sql/pglite@0.6.4
// Then run node tests/chat-inbox.pglite.mjs
import { PGlite } from '@electric-sql/pglite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const db=new PGlite()
const q=async sql=>(await db.query(sql)).rows
const one=async sql=>Object.values((await q(sql))[0])[0]
const uid=i=>'00000000-0000-4000-8000-00000000000'+i
let step='schema'
try{
await db.exec("create role anon;create role authenticated;create role supabase_auth_admin;create schema auth;create publication supabase_realtime;create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,is_anonymous bool default false,raw_app_meta_data jsonb default '{\"provider\":\"email\"}');create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;grant usage on schema auth to authenticated;")
// Local stand-in for Supabase Storage. No live audio or user sessions are used.
await db.exec(`
  create schema storage;
  create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
  create table storage.objects(bucket_id text, name text);
  alter table storage.objects enable row level security;
  grant usage on schema storage to anon,authenticated;
  grant select,insert,delete on storage.objects to anon,authenticated;
`)
for (const file of fs.readdirSync('supabase/migrations').filter(x=>x.endsWith('.sql')).sort()){
step=file
await db.exec(fs.readFileSync('supabase/migrations/'+file,'utf8').replace('create extension if not exists pgcrypto;',''))
}
step='fixtures'
for (const i of [1,2,3,4]) await db.query('insert into auth.users(id,email,email_confirmed_at) values ($1,$2,$3)',[uid(i),'qa'+i+'@gmail.com',i===4?null:new Date()])
await db.query('insert into chat_admins(user_id) values ($1)',[uid(3)])
const as=async i=>db.exec("reset role; set role "+(i?'authenticated':'anon')+"; set request.jwt.claim.sub='"+(i?uid(i):'')+"'")
const send=async (room,id)=>one("select (public.chat_send_message("+ (room?"'"+room+"'":"null")+",'"+id+"','qa')).conversation_id")
step='roles'
await as(0);await assert.rejects(q('select * from chat_messages'))
await as(4);assert.equal(await one('select chat_is_verified()'),false)
await assert.rejects(send(null,crypto.randomUUID()))
await as(1); assert.equal(await one('select chat_my_role()'),'visitor')
step='profile'
await q("select chat_complete_profile('visitor1','QA One','#046ab0')")
step='first_send'
const client=crypto.randomUUID()
const a=await send(null,client)
assert.equal(await send(a,client),a)
assert.equal((await q('select * from chat_messages')).length,1)
step='visitor2'
await as(2)
await assert.rejects(q('select * from chat_inbox()'))
assert.equal((await q('select * from chat_messages')).length,0)
assert.equal((await q('select * from chat_profiles')).length,0)
await assert.rejects(send(a,crypto.randomUUID()))
const b=await send(null,crypto.randomUUID())
assert.notEqual(a,b)
assert.equal((await q('select * from chat_conversations')).length,1)
await assert.rejects(q("insert into chat_admins(user_id) values (auth.uid())"))
step='admin'
await as(3);assert.equal(await one('select chat_my_role()'),'admin')
assert.equal((await q('select * from chat_inbox()')).length,2)
const missing=(await q("select * from chat_inbox()")).find(x=>x.conversation_id===b)
assert.ok(missing.visitor_display_name.startsWith('Pengunjung '))
assert.equal(Number(missing.unread_count),1)
const latest = await one("select id from chat_messages where conversation_id='" + b + "'")
await db.query('select chat_mark_read($1,$2)', [b, latest])
assert.equal(Number((await q('select * from chat_inbox()')).find(x=>x.conversation_id===b).unread_count),0)
await send(b,crypto.randomUUID())
await as(2)
assert.equal((await q('select * from chat_messages')).length,2)
await q("select chat_complete_profile('visitor2','QA Two','#046ab0')")
await as(3)
assert.equal((await q("select * from chat_inbox()")).find(x=>x.conversation_id===b).visitor_display_name,'QA Two')
step='receipts and message removal'
const state=room=>db.query('select * from chat_peer_state($1)', [room]).then(r=>r.rows)
const remove=id=>db.query('select chat_remove_own($1) as stamp',[id]).then(r=>r.rows[0].stamp)
const reply=await one("select id from chat_messages where sender_id=auth.uid() and conversation_id='"+b+"'")
assert.equal((await state(b))[0].peer_username,'visitor2')
assert.equal((await state(b))[0].read_id,null)
await assert.rejects(remove(latest))
await as(1)
assert.deepEqual(await state(b),[])
await assert.rejects(remove(latest))
await as(2)
assert.equal((await state(b))[0].read_id,latest)
await db.query('select chat_mark_read($1,$2)',[b,reply])
await assert.rejects(remove(reply))
const stamp=await remove(latest)
assert.deepEqual(await remove(latest),stamp)
await as(3)
assert.equal((await state(b))[0].read_id,reply)
assert.equal(await one("select body from chat_messages where id='"+latest+"'"),'Pesan dihapus')
await remove(reply)
assert.equal((await q('select * from chat_inbox()')).find(x=>x.conversation_id===b).preview,'Pesan dihapus')
await as(0)
await assert.rejects(state(b))
await assert.rejects(remove(reply))
await as(3)
console.log('RECEIPTS_REMOVAL_PASS')
console.log('INBOX_RECOVERY_PASS')
await send(a,crypto.randomUUID())
await as(2);assert.equal((await q('select * from chat_messages')).length,2)
await as(1);assert.equal((await q('select * from chat_messages')).length,2)
step='rate'
for(let i=0;i<9;i++)await send(a,crypto.randomUUID())
await assert.rejects(send(a,crypto.randomUUID()))
step='music'
const file = n=>uid(n)+'.mp3'
const publish = n=>db.query('select music_publish($1,$2,$3,$4,123) as id',['Track '+n,'Test','QA',file(n)]).then(x=>x.rows[0].id)
const upload = n=>db.query("insert into storage.objects values ('fahri-music',$1)",[file(n)])
const move = (id,n)=>db.query('select music_move($1,$2)',[id,n])
await as(3)
await assert.rejects(publish(1))
await assert.rejects(db.query("insert into storage.objects values ('fahri-music','bad.html')"))
for(const n of [1,2,3]) { await upload(n); await publish(n) }
const third = await one('select id from music_tracks where position=3')
await move(third,1)
const list = async()=> (await q('select title from music_tracks order by position')).map(t=>t.title)
assert.deepEqual(await list(),['Track 3','Track 1','Track 2'])
await assert.rejects(move(third,5))
await move(third,3)
for(const n of [0,1,2,4]){
  await as(n)
  assert.deepEqual(await list(),['Track 1','Track 2','Track 3'])
  await assert.rejects(upload(4))
  await assert.rejects(publish(4))
  await assert.rejects(move(third,1))
  await assert.rejects(q('delete from music_tracks'))
}
step='lyrics permissions'
await as(3)
const saveLrc = value => db.query('insert into music_lyrics (track_id,lrc) values ($1,$2) on conflict(track_id) do update set lrc=excluded.lrc',[third,value])
await saveLrc('[00:00] QA')
await saveLrc('[00:01] QA')
await assert.rejects(saveLrc('x'.repeat(50001)))
for (const role of [0,1,2,4]) {
  await as(role)
  assert.equal(await one('select lrc from music_lyrics'),'[00:01] QA')
  await assert.rejects(saveLrc('denied'))
  if(role) assert.equal((await q('delete from music_lyrics returning track_id')).length,0)
}
await as(3)
assert.equal((await q('delete from music_lyrics returning track_id')).length,1)
console.log('LYRICS_RLS_OK')
console.log('MUSIC_ACL_ORDER_PASS')
console.log('DB_PASS')
}catch(e){console.log('FAIL',step,e.code,e.message.slice(0,140));process.exitCode=1}
await db.close()
