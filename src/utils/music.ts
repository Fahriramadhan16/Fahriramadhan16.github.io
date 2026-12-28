export type Track = {
  id: string
  title: string
  artist: string
  genre: string
  seconds: number
  position: number
  object_name: string
  created_at: string
}

export function clock(value: number) {
  const t = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0
  return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0')
}

export function queueFor(tracks: Track[], query: string, genre: string, sort: string) {
  const key = query.trim().toLowerCase()
  const rows = tracks.filter(t => (!genre || t.genre === genre) &&
    [t.title, t.artist, t.genre].join(' ').toLowerCase().includes(key))
  if (sort === 'latest') return rows.sort((a,b) => b.created_at.localeCompare(a.created_at))
  if (sort === 'name') return rows.sort((a,b) => a.title.localeCompare(b.title,'id'))
  return rows.sort((a,b) => a.position - b.position)
}

const formats = new Map([['mp3','audio/mpeg'],['m4a','audio/mp4'],['ogg','audio/ogg'],['wav','audio/wav']])
export function audioType(file: Pick<File,'name'|'size'>) {
  const ext = file.name.split('.').pop()?.toLowerCase() || ''
  const mime = formats.get(ext)
  if (!mime || !file.size || file.size > 25*1024*1024) throw Error('Gunakan MP3, M4A, OGG, atau WAV hingga 25 MB.')
  return { ext, mime }
}

export function durationOf(file: File) {
  return new Promise<number>((resolve, reject) => {
    const audio = new Audio()
    const url = URL.createObjectURL(file)
    const done = (duration = 0) => {
      clearTimeout(timer)
      audio.onloadedmetadata = audio.onerror = null
      URL.revokeObjectURL(url)
      if (duration > 0 && duration <= 86400) resolve(Math.ceil(duration))
      else reject(Error('Audio tidak dapat dibaca. Periksa file atau gunakan MP3.'))
    }
    const timer = setTimeout(() => done(),15000)
    audio.preload = 'metadata'
    audio.onloadedmetadata = () => done(audio.duration)
    audio.onerror = () => done()
    audio.src = url
  })
}
