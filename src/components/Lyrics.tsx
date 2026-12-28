import { useEffect, useMemo, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { Mic2, Timer, Upload } from 'lucide-react'
import { chatClient } from '../services/account'
import { parseLrc, timestamp, activeLine } from '../utils/lyrics'
import type { Track } from '../utils/music'

type Props = { track:Track; admin:boolean; playing:boolean; elapsed:number
  audio:{current:HTMLAudioElement|null}; seek(t:number):void }

export function Lyrics({track,admin,playing,elapsed,audio,seek}:Props) {
  const [saved,save]=useState('')
  const [draft,edit]=useState('')
  const [editing,openEditor]=useState(false)
  const [visible,show]=useState(true)
  const [busy,setBusy]=useState(false)
  const [error,report]=useState('')
  const [loaded,ready]=useState(false)
  const [revision,retry]=useState(0)
  const [position,tick]=useState(0)
  const view=useRef<HTMLDivElement>(null)
  const area=useRef<HTMLTextAreaElement>(null)
  const reduced=useReducedMotion()
  const source=editing && admin ? draft : saved
  const lines=useMemo(()=>parseLrc(source),[source])
  const time=playing?position:elapsed
  const index=activeLine(lines,time)

  useEffect(()=>{
    let alive=true
    const db=chatClient()
    if(db) void db.from('music_lyrics').select('lrc').eq('track_id',track.id).maybeSingle()
      .then(({data,error})=>{
        if(!alive)return
        if(error){report('Lirik belum dapat dimuat.');return}
        save(data?.lrc||'')
        ready(true)
      })
    return ()=>{alive=false}
  },[track.id,revision])
  useEffect(()=>{ if(!admin){openEditor(false); edit('')} },[admin])
  useEffect(()=>{
    if(!playing || !visible || !lines.length)return
    const update=()=>tick(audio.current?.currentTime||0)
    update()
    const timer=window.setInterval(update,60)
    return ()=>clearInterval(timer)
  },[playing,visible,lines.length,audio])
  useEffect(()=>{
    const box=view.current, line=box?.children[Math.max(index,0)] as HTMLElement|undefined
    if(line && box)box.scrollTo({top:line.offsetTop+(line.offsetHeight-box.clientHeight)/2,
      behavior:reduced?'instant':'smooth'})
  },[index,reduced,visible,lines.length])
  function stamp(){
    const el=area.current
    if(!el)return
    report('')
    const start=draft.slice(0,el.selectionStart).lastIndexOf('\n')+1
    const line=timestamp(audio.current?.currentTime||0)
    const after=draft.slice(start).replace(/^(?:\[\d+:\d+(?:\.\d+)?\])+/,'')
    const next=draft.slice(0,start)+line+after
    edit(next)
    const n=next.indexOf('\n',start)
    requestAnimationFrame(()=>{el.focus();el.setSelectionRange(n<0?next.length:n+1,n<0?next.length:n+1)})
  }
  function markPart(){
    const el=area.current
    if(!el)return
    const cursor=el.selectionStart
    const before=draft.slice(0,cursor)
    const row=before.slice(before.lastIndexOf('\n')+1)
    if(!/^\[\d+:\d+(?:\.\d+)?\]/.test(row) || /[<\[][^>\]]*$/.test(row)){
      report('Tandai waktu baris dahulu, lalu letakkan kursor tepat sebelum kata.');return
    }
    const tag=timestamp(audio.current?.currentTime||0).slice(1,-1)
    const next=before.replace(/<\d+:\d+(?:\.\d+)?>$/,'')+'<'+tag+'>'
    report('')
    edit(next+draft.slice(cursor))
    requestAnimationFrame(()=>{el.focus();el.setSelectionRange(next.length,next.length)})
  }
  async function publish(){
    const db=chatClient()
    if(!db || !admin || busy)return
    if(!draft.trim() && saved && !confirm('Hapus lirik lagu ini?'))return
    if(draft.trim() && (!lines.length || draft.length>50000 || lines.some(l=>l.at>track.seconds || l.parts.some((v,i)=>v.at>track.seconds || (i>0 && v.at<l.parts[i-1].at))))){
      report('Periksa waktu lirik dan durasi lagu. Maksimal 50.000 karakter.');return
    }
    setBusy(true)
    try {
      const table=db.from('music_lyrics')
      const result=draft.trim()?await table.upsert({track_id:track.id,lrc:draft.trim()})
        :await table.delete().eq('track_id',track.id).select('track_id').single()
      if(result.error)throw result.error
      save(draft.trim());openEditor(false);show(true);report('')
    } catch {report('Lirik gagal disimpan. Periksa koneksi dan akses admin.')}
    finally {setBusy(false)}
  }
  if(!admin && !saved && !error)return null
  return <section className="ml" aria-label="Lirik lagu">
    <div className="ml-bar">
      <button className="mu-line" aria-expanded={visible && !!lines.length}
        disabled={!lines.length} onClick={()=>show(!visible)}><Mic2 size={17}/>Lirik</button>
      {admin && loaded && !editing && <button className="mu-line"
        onClick={()=>{edit(saved);openEditor(true);show(true)}}>{saved?'Edit lirik':'Tambah lirik'}</button>}
      {lines.length>0 && <small>{editing?lines.length+' baris bertanda waktu':'Ketuk baris untuk melompat'}</small>}
    </div>
    {error && <p role="alert">{error} {!loaded && <button onClick={()=>{report('');retry(revision+1)}}>Coba lagi</button>}</p>}
    {admin && editing && <fieldset disabled={busy}>
      <label htmlFor="lyric-input">Lirik tersinkron · {track.title}</label>
      <p>Impor LRC atau tempel teks. Putar lagu, pilih baris dan tekan Tandai waktu. Kursor akan maju satu baris. Untuk sorotan per kata, letakkan kursor sebelum kata lalu tekan Tandai kata.</p>
      <textarea id="lyric-input" placeholder="[00:05.00]Teks baris pertama" ref={area}
        maxLength={50000} value={draft} onChange={e=>edit(e.target.value)}/>
      <div className="ml-bar">
        <button className="mu-line" onClick={stamp}><Timer size={16}/>Tandai waktu</button>
        <button className="mu-line" onClick={markPart}>Tandai kata</button>
        <label className="mu-line"><Upload size={16}/>Impor LRC
          <input type="file" accept=".lrc,.txt" onChange={async e=>{
            const f=e.target.files?.[0]
            e.target.value=''
            if(!f)return
            try{
              if(f.size>200000)throw Error()
              const raw=await f.text()
              if(raw.length>50000)throw Error()
              edit(raw);report('')
            }catch{report('Gunakan berkas teks hingga 50.000 karakter.')}
          }}/>
        </label>
      </div>
      <p>Hanya terbitkan lirik yang boleh Anda bagikan. Baris tanpa waktu tidak ditampilkan.</p>
      <div className="ml-bar">
        <button className="mu-primary" disabled={draft.trim()===saved} onClick={publish}>
          {busy?'Menyimpan…':!draft.trim() && saved?'Hapus lirik':'Simpan lirik'}</button>
        <button className="mu-line" onClick={()=>{report('');openEditor(false)}}>Batal</button>
      </div>
    </fieldset>}
    {visible && !!lines.length && <div className="ml-scroll" ref={view}>
      {lines.map((line,i)=><button key={i} aria-current={i===index?'true':undefined}
        aria-label={line.text} onClick={()=>seek(line.at)}>
        {i===index ? line.parts.map((p,j)=><span key={j}
          className={p.at<=time?'ml-lit':''}>{p.text}</span>) : line.text}
      </button>)}
    </div>}
  </section>
}
