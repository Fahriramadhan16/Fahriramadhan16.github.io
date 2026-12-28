export type Lyric = { at: number; text: string; parts: { at: number; text: string }[] }
export function timestamp(t: number) {
  const c = Math.max(0, Math.round(t * 100))
  const pair = (n: number) => String(n).padStart(2,'0')
  return '[' + pair(Math.floor(c/6000)) + ':' + pair(Math.floor(c/100)%60) + '.' + pair(c%100) + ']'
}
const time = (m: string,s: string) => Number(m)*60+Number(s)
export function parseLrc(src: string): Lyric[] {
  const result: Lyric[] = []
  const offset = Number(src.match(/^\[offset:([+-]?\d+)\]/im)?.[1] || 0)/1000
  for (const row of src.split(/\r?\n/)) {
    const tags = [...row.matchAll(/\[(\d{1,4}):([0-5]\d(?:\.\d{1,3})?)\]/g)]
    if (!tags.length) continue
    const body = row.slice((tags[tags.length-1]?.index ?? 0)+tags[tags.length-1][0].length).trim()
    if (!body) continue
    const fragments = body.split(/<(\d{1,4}):([0-5]\d(?:\.\d{1,3})?)>/g)
    if(tags.length*fragments.length>50000 || tags.length*body.length>250000)return []
    for (const [,mm,ss] of tags) {
      const start = time(mm,ss)+offset
      const shift = start-time(tags[0][1],tags[0][2])
      const parts = [{at:Math.max(0,start),text:fragments[0]}]
      for (let i=1;i<fragments.length;i+=3)
        parts.push({at:Math.max(0,time(fragments[i],fragments[i+1])+shift),text:fragments[i+2]})
      const text = parts.map(v=>v.text).join('')
      if(text.trim()) result.push({at:Math.max(0,start),text,parts})
    }
  }
  return result.sort((a,b)=>a.at-b.at)
}
export function activeLine(lines: Lyric[], t:number) {
  let lo=0,hi=lines.length
  while(lo<hi) {
    const mid=(lo+hi)>>>1
    if(lines[mid].at<=t) lo=mid+1
    else hi=mid
  }
  return lo-1
}
