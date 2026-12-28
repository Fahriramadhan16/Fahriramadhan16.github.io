import { useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, useReducedMotion } from 'motion/react'
import { ChevronDown, ChevronUp, EyeOff, Pause, Play, SkipBack, SkipForward, AudioLines } from 'lucide-react'
import { clock, type Track } from '../utils/music'

type Props = {
  track: Track; playing: boolean; elapsed: number; canSkip: boolean
  onToggle(): void; next(): void; previous(): void; seek(t:number): void
}
export function MusicNotch({track,playing,elapsed,onToggle,next,previous,seek,canSkip}:Props) {
  const [hidden,hide]=useState(false)
  const [expanded,expand]=useState(false)
  const reduced=useReducedMotion()
  return createPortal(hidden ?
    <button className="mn-restore" aria-label="Tampilkan pemutar mini" onClick={()=>hide(false)}>
      <AudioLines size={20}/>
    </button> :
    <motion.aside aria-label="Pemutar mini" className="mn" layout={!reduced}
      initial={reduced?false:{y:-70,opacity:0}} animate={{y:0,opacity:1}}
      transition={{type:'spring',damping:26,stiffness:250}}>
      <div className="mn-bar">
        <a href="#/music" aria-label="Kembali ke Music">
          <i className={playing?'mn-live':''}><b/><b/><b/><b/></i>
          <span><strong>{track.title}</strong><small>{track.artist}</small></span>
        </a>
        <button aria-label={playing?'Jeda':'Putar'} onClick={onToggle}>
          {playing?<Pause size={18} fill="currentColor"/>:<Play size={18} fill="currentColor"/>}
        </button>
        <button aria-label="Berikutnya" disabled={!canSkip} onClick={next}><SkipForward size={17}/></button>
        <button aria-expanded={expanded} aria-label="Kontrol tambahan" onClick={()=>expand(!expanded)}>
          {expanded?<ChevronUp/>:<ChevronDown/>}
        </button>
        <button aria-label="Sembunyikan pemutar mini" onClick={()=>{expand(false);hide(true)}}><EyeOff size={17}/></button>
      </div>
      {expanded && <div className="mn-scrub">
        <button aria-label="Sebelumnya" disabled={!canSkip} onClick={previous}><SkipBack size={17}/></button>
        {clock(elapsed)}
        <input type="range" aria-label="Posisi pemutar mini" min={0} step={0.1} max={track.seconds}
          value={Math.min(elapsed,track.seconds)} onChange={e=>seek(e.target.valueAsNumber)}/>
        {clock(track.seconds)}
      </div>}
      <div className="mn-progress" style={{width:100*Math.min(1,elapsed/(track.seconds||1))+'%'}}/>
    </motion.aside>,document.body)
}
