import { Lyrics } from '../components/Lyrics'
import { MusicArtwork } from '../components/MusicArtwork'
import { motion, useReducedMotion } from 'motion/react'
import { createPortal } from 'react-dom'
import { MusicNotch } from '../components/MusicNotch'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AudioLines, Check, ChevronDown, ChevronUp, Disc3, ListMusic, Pause, Play, Plus, RefreshCw, Repeat1, Search, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react'
import { chatClient } from '../services/account'
import { AddMusic } from '../components/AddMusic'
import { clock, queueFor, type Track } from '../utils/music'
import '../styles/music.css'
import '../styles/studio.css'

export function MusicPage({host}:{host:HTMLDivElement | null}) {
  const reduced=useReducedMotion()
  const [client] = useState(chatClient)
  const [tracks, setTracks] = useState<Track[]>([])
  const [role, setRole] = useState<'guest'|'visitor'|'admin'>('guest')
  const [loading,setLoading] = useState(true)
  const [failed,setFailed] = useState(false)
  const [adding,setAdding] = useState(false)
  const [editing,setEditing] = useState(false)
  const [moving,setMoving] = useState(false)
  const [query,setQuery] = useState('')
  const [genre,setGenre] = useState('')
  const [sort,setSort] = useState('order')
  const [notice,setNotice] = useState('')
  const [selected,setSelected] = useState('')
  const [playing,setPlaying] = useState(false)
  const [elapsed,setElapsed] = useState(0)
  const [volume,setVolume] = useState(0.75)
  const [muted,setMuted] = useState(false)
  const [repeat,setRepeat] = useState(false)
  const [issue,setIssue] = useState('')
  const audio = useRef<HTMLAudioElement>(null)
  const request = useRef(0)
  const attempt = useRef(0)
  const genres = useMemo(() => [...new Set(tracks.map(t => t.genre))].sort(),[tracks])
  const queue = useMemo(() => queueFor(tracks,query,genre,sort),[tracks,query,genre,sort])
  const current = tracks.find(t => t.id === selected) ?? queue[0]
  const admin = role === 'admin'
  const load = useCallback(async () => {
    const seq = ++request.current
    if (!client) { setLoading(false); setFailed(true); return }
    setLoading(true)
    const {data,error} = await client.from('music_tracks').select('*').order('position')
    if (seq !== request.current) return
    if (!error) setTracks((data || []) as Track[])
    setLoading(false)
    setFailed(Boolean(error))
  },[client])

  useEffect(() => {
    void load()
    if (!client) return
    let version = 0
    const {data} = client.auth.onAuthStateChange((_event,session) => {
      const id = ++version
      if (!session) {
        setRole('guest')
        setEditing(false)
        setAdding(false)
        return
      }
      window.setTimeout(async () => {
        if (id !== version) return
        const {data: value} = await client.rpc('chat_my_role')
        if (id === version) setRole(value === 'admin' ? 'admin' : 'visitor')
      },0)
    })
    return () => { version++; request.current++; data.subscription.unsubscribe() }
  },[client,load])

  useEffect(() => {
    if (audio.current) {
      audio.current.volume = volume
      audio.current.muted = muted
    }
  },[volume, muted])

  function play(track?: Track) {
    const el = audio.current
    if (!track || !client || !el) return
    const seq = ++attempt.current
    const src = client.storage.from('fahri-music').getPublicUrl(track.object_name).data.publicUrl
    if (src !== el.src || el.error) {
      el.src = src
      setSelected(track.id)
      setElapsed(0)
    }
    setIssue('')
    void el.play().catch(() => {
      if (seq === attempt.current) setIssue('Audio belum dapat diputar. Periksa koneksi lalu tekan putar kembali.')
    })
  }
  function toggle(track?: Track) {
    if (playing && current?.id === track?.id) {
      attempt.current++
      audio.current?.pause()
    } else play(track)
  }
  function step(direction: number, ended = false) {
    if (!queue.length) return
    const at = queue.findIndex(t => t.id === current?.id)
    if (ended && at === queue.length - 1) return
    play(queue[at < 0 ? 0 : (at + direction + queue.length) % queue.length])
  }
  function reset() { setQuery(''); setGenre(''); setSort('order') }
  async function move(t: Track, target: number) {
    if (!admin || !client || moving || target === t.position) return
    setMoving(true)
    const {error} = await client.rpc('music_move',{p_track:t.id,p_target:target})
    setNotice(error ? 'Urutan belum tersimpan. Coba lagi.' : 'Urutan putar disimpan.')
    await load()
    setMoving(false)
  }
  function jump(time:number) {
    if (!current || !audio.current) return
    if (!selected) play(current)
    audio.current.currentTime = Math.max(0,Math.min(current.seconds,time))
    setElapsed(audio.current.currentTime)
  }
  const total = current?.seconds || 0
  const pause = playing ? 'Jeda' : 'Putar'
  return <>
    <audio ref={audio} preload="none" loop={repeat}
      onTimeUpdate={e => setElapsed(e.currentTarget.currentTime)}
      onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)}
      onEnded={()=>{setPlaying(false);step(1,true)}}
      onError={()=> {setPlaying(false); setIssue('Gagal memuat audio. Pilih lagu lain atau coba lagi.')}}/>
    {host && createPortal(
  <section className="mu" aria-label="Music" lang="id">
    <header className="mu-head">
      <div><h2>Music{admin && <small className="mu-badge">Studio</small>}</h2><p>Pilihan musik Fahri</p></div>
      <div className="mu-tools">
        {admin ? <>
          {tracks.length>1 && <button className="mu-line" onClick={()=>{reset();setEditing(!editing)}} aria-pressed={editing}>
            {editing ? <Check size={16}/> : <ListMusic size={17}/>}{editing?'Selesai':'Atur urutan'}
          </button>}
          <button className="mu-primary" onClick={()=>setAdding(true)}><Plus size={17}/>Tambah musik</button>
        </> : role==='guest' && client && <a className="mu-line" href="#/chat?next=music">Login admin</a>}
      </div>
    </header>
    <motion.div className={'mu-deck'+(playing?' is-live':'')}
      initial={reduced?false:{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{duration:.42}}>
      <MusicArtwork playing={playing} track={current?.id}/>
      <div className="mu-player">
        <small><AudioLines size={16}/> {playing?'SEDANG DIPUTAR':selected?'PEMUTAR':'FAHRI STUDIO'}</small>
        <h3>{current?.title || (loading?'Memuat musik…':failed?'Daftar belum tersedia':tracks.length?'Pilih lagu':'Fahri Studio')}</h3>
        <p>{current ? current.artist + ' · ' + current.genre : tracks.length ? 'Pilih lagu dari daftar di bawah.' : 'Koleksi musik pribadi Fahri'}</p>
        <input className="mu-progress" type="range" aria-label="Posisi pemutaran" disabled={!selected || !total}
          min={0} max={total || 1} step={0.1} value={Math.min(total,elapsed)}
          aria-valuetext={clock(elapsed)} onChange={e=>{if(audio.current) audio.current.currentTime=e.target.valueAsNumber;setElapsed(e.target.valueAsNumber)}}/>
        <div className="mu-time"><span>{clock(elapsed)}</span><span>{clock(total)}</span></div>
        <div className="mu-controls">
          <button disabled={!queue.length} aria-label="Sebelumnya" onClick={()=>step(-1)}><SkipBack size={19}/></button>
          <button className="mu-play" disabled={!current} aria-label={pause} onClick={()=>toggle(current)}>
            {playing?<Pause fill="currentColor" size={21}/>:<Play fill="currentColor" size={21}/>}
          </button>
          <button disabled={!queue.length} aria-label="Berikutnya" onClick={()=>step(1)}><SkipForward size={19}/></button>
          <button aria-label="Ulangi lagu" aria-pressed={repeat} onClick={()=>setRepeat(!repeat)}><Repeat1 size={18}/></button>
          <button className="mu-volume" aria-label={muted?'Nyalakan suara':'Bisukan'} onClick={()=>{if(!volume)setVolume(.75);setMuted(!muted && volume>0)}}>
            {muted||!volume?<VolumeX size={18}/>:<Volume2 size={18}/>}
          </button>
          <input type="range" aria-label="Volume musik" min={0} max={1} step={0.01} value={muted?0:volume}
            onChange={e=>{setMuted(false);setVolume(e.target.valueAsNumber)}}/>
        </div>
      </div>
    </motion.div>
    {current && <Lyrics key={current.id} track={current} admin={admin} audio={audio}
      seek={jump} elapsed={elapsed} playing={playing}/>}
    {issue && <p role="alert">{issue}</p>}
    <div className="mu-list-head">
      <h3>Daftar putar <span>{queue.length}</span></h3>
      <button aria-label="Muat ulang daftar" disabled={loading||moving} onClick={()=>void load()}><RefreshCw size={16}/></button>
    </div>
    {editing ? <p>Gunakan panah atau pilih nomor posisi. Perubahan langsung tersimpan untuk semua pendengar.</p> :
      <div className="mu-filter">
        <label><Search size={17}/><input type="search" placeholder="Cari lagu atau artis" aria-label="Cari lagu atau artis" value={query} onChange={e=>setQuery(e.target.value)}/></label>
        <select value={genre} aria-label="Genre" onChange={e=>setGenre(e.target.value)}>
          <option value="">Semua genre</option>{genres.map(g=><option key={g}>{g}</option>)}
        </select>
        <select value={sort} aria-label="Urutkan" onChange={e=>setSort(e.target.value)}>
          <option value="order">Urutan Fahri</option><option value="latest">Terbaru</option><option value="name">Judul A–Z</option>
        </select>
      </div>}
    {failed && <p role="alert">Daftar belum dapat dimuat. Periksa koneksi lalu tekan muat ulang.</p>}
    {notice && <p role="status">{notice}</p>}
    {!queue.length && !failed && <div className="mu-empty">
      <Disc3 size={29}/><strong>{loading?'Memuat…':!tracks.length?'Belum ada lagu':'Lagu tidak ditemukan'}</strong>
      {!loading && (tracks.length ? <button className="mu-line" onClick={reset}>Hapus filter</button> :
        <p>{admin?'Tekan Tambah musik untuk mengunggah lagu pertama.':'Lagu akan tampil di sini setelah Fahri mengunggahnya.'}</p>)}
    </div>}
    <ol aria-label="Daftar lagu">
      {queue.map(t=>{
        const active = t.id === current?.id
        return <motion.li key={t.id} layout={reduced?false:'position'}
          initial={reduced?false:{opacity:0,y:8}} animate={{opacity:1,y:0}}
          transition={{duration:.24,delay:reduced?0:Math.min(6,queue.indexOf(t))*.035}} className={active?'mu-active':''}>
          <button className="mu-song" aria-label={(active && playing?'Jeda ':'Putar ')+t.title} onClick={()=>toggle(t)}>
            <small>{String(t.position).padStart(2,'0')}</small>
            <i>{playing && active?<AudioLines size={19}/>:<Play size={16}/>}</i>
            <span><strong>{t.title}</strong><small>{t.artist} · {t.genre}</small></span>
            <time>{clock(t.seconds)}</time>
          </button>
          {admin && editing && <div className="mu-sort">
            <button disabled={moving||t.position===1} aria-label={'Naikkan '+t.title} onClick={()=>void move(t,t.position-1)}><ChevronUp size={18}/></button>
            <select disabled={moving} aria-label={'Posisi '+t.title} value={t.position} onChange={e=>void move(t,Number(e.target.value))}>
              {tracks.map(row=><option key={row.position}>{row.position}</option>)}
            </select>
            <button disabled={moving||t.position===tracks.length} aria-label={'Turunkan '+t.title} onClick={()=>void move(t,t.position+1)}><ChevronDown size={18}/></button>
          </div>}
        </motion.li>
      })}
    </ol>
    {admin && adding && <AddMusic genres={genres} close={()=>setAdding(false)} published={()=>{
      reset();setAdding(false);setNotice('Musik diterbitkan.');void load()
    }}/>}
  </section>, host)}
    {!host && current && selected && <MusicNotch track={current} playing={playing}
      elapsed={elapsed} onToggle={()=>toggle(current)} next={()=>step(1)} previous={()=>step(-1)}
      seek={jump} canSkip={queue.length>0} />}
  </>
}
