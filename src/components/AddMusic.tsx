import { useRef, useState, type FormEvent } from 'react'
import { UploadCloud } from 'lucide-react'
import { Modal } from './MediaViewer'
import { chatClient } from '../services/account'
import { audioType, durationOf } from '../utils/music'

export function AddMusic({ close, published, genres }: {
  close: () => void; published: (id: string) => void; genres: string[]
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const lock = useRef(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const client = chatClient()
    if (!client || lock.current) return
    const data = new FormData(event.currentTarget)
    const field = (key: string) => String(data.get(key) || '').trim()
    lock.current = true
    setBusy(true)
    setError('')
    try {
      const file = data.get('file')
      if (!(file instanceof File) || !field('title') || !field('artist') || !field('genre'))
        throw Error('Lengkapi judul, artis, genre, dan file audio.')
      const { ext, mime } = audioType(file)
      const seconds = await durationOf(file)
      const path = crypto.randomUUID() + '.' + ext
      const bucket = client.storage.from('fahri-music')
      const sent = await bucket.upload(path, file, { contentType: mime, upsert: false })
      if (sent.error) throw Error('Unggahan gagal. Cek sesi admin, koneksi, dan kapasitas penyimpanan.')
      const result = await client.rpc('music_publish', {
        p_title: field('title'), p_artist: field('artist'), p_genre: field('genre'),
        p_name: path, p_seconds: seconds,
      })
      if (result.error || !result.data) {
        await bucket.remove([path]).catch(() => undefined)
        throw Error('Publikasi belum terkonfirmasi. Muat ulang daftar sebelum mencoba lagi.')
      }
      published(String(result.data))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Terjadi gangguan saat mengunggah.')
    } finally {
      setBusy(false)
      lock.current = false
    }
  }
  return <Modal label="Tambah musik" close={() => { if (!busy) close() }}>
    <form className="mu-upload" onSubmit={submit}>
      <fieldset disabled={busy}>
        <label>Judul lagu<input name="title" required maxLength={100} placeholder="Judul" /></label>
        <label>Artis<input name="artist" required maxLength={80} placeholder="Nama artis" /></label>
        <label>Genre<input name="genre" required list="mu-genres" maxLength={36} placeholder="Pilih atau ketik genre" /></label>
        <datalist id="mu-genres">{genres.map(g => <option key={g} value={g}/>)}</datalist>
        <label>File audio · maks. 25 MB<input name="file" type="file" accept=".mp3,.m4a,.ogg,.wav" required /></label>
        <small>MP3, M4A, OGG, atau WAV. MP3 disarankan untuk kompatibilitas.</small>
        <label className="mu-consent"><input type="checkbox" required/>Saya berhak membagikan audio ini secara publik. File dapat diakses oleh siapa pun.</label>
        {error && <p role="alert">{error}</p>}
        <button className="mu-primary" type="submit"><UploadCloud size={17}/>{busy ? 'Mengunggah…' : 'Unggah dan terbitkan'}</button>
      </fieldset>
    </form>
  </Modal>
}
