import { motion, useReducedMotion } from 'motion/react'

export function MusicArtwork({playing,track}:{playing:boolean;track?:string}){
  const reduced=useReducedMotion()
  const hue=track ? Array.from(track).reduce((sum,c)=>sum+c.charCodeAt(0),0)%300 : 0
  return <div className="mu-sleeve" aria-hidden="true">
    <div className={'mu-disk'+(playing?' spin':'')}/>
    <motion.div className="mu-cover" key={track} initial={reduced?false:{opacity:0,x:15}}
      animate={{opacity:1,x:0}} transition={{delay:.1,duration:.52,ease:'easeOut'}}>
      <svg viewBox="0 0 220 220" style={{filter:'hue-rotate('+hue+'deg)'}}>
        <defs>
          <linearGradient id="muSky" x2="0" y2="1">
            <stop stopColor="#142e60"/><stop offset=".36" stopColor="#8caacb"/>
            <stop offset=".58" stopColor="#ffc69f"/><stop offset=".61" stopColor="#91849c"/>
            <stop offset="1" stopColor="#183352"/>
          </linearGradient>
          <radialGradient id="muGlow"><stop stopColor="#ffdeae"/><stop offset="1" stopColor="#ffbf9a" stopOpacity="0"/></radialGradient>
        </defs>
        <rect width="220" height="220" fill="url(#muSky)"/>
        <circle cx="144" cy="105" r="90" fill="url(#muGlow)"/>
        {Array.from({length:35},(_,i)=><circle key={i} cx={i*67%220} cy={(i*i*3+5)%76} r={i%4===1?.8:.38} fill="white"/>)}
        <circle cx="144" cy="100" r="25" fill="#fff4cd"/>
        <path d="M0 112L30 81 53 98 83 87 98 106 133 119 168 110 193 90 220 82V131H0" fill="#636989"/>
        <path d="M0 95L32 108 44 105 64 118 86 119 123 133H0M220 95L183 113 171 122 152 129H220" fill="#334b74"/>
        {Array.from({length:30},(_,i)=><path key={i}
          d={'M'+(141-Math.sin(i*8)*7-i*.6)+' '+(132+i*2.8)+'h'+(4+Math.cos(i)*5+i*1.2)}
          stroke="#ffddae" opacity={.88-i/34}/>)}
        <path d="M0 126L40 137 91 170 149 178 220 161V220H0" fill="#163256"/>
        <path d="M0 199L89 184 142 165 220 140V220H0" fill="#0b1c35"/>
        <g fill="white" letterSpacing="3" fontSize="8" fontWeight="600"><text x="16" y="24">FAHRI</text>
          <text x="16" y="36">STUDIO</text></g>
      </svg>
    </motion.div>
  </div>
}
