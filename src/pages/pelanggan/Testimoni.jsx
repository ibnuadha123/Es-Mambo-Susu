import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase, supabaseSiap } from '../../lib/supabase.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { testimoni as contoh } from '../../data/contoh.js'
import { tanggal } from '../../lib/format.js'

const MAKS = 500

export default function Testimoni() {
  const { user } = useAuth()
  const [daftar, setDaftar] = useState(null)
  const [galat, setGalat] = useState('')
  const [ulasan, setUlasan] = useState('')
  const [kirim, setKirim] = useState(false)
  const [pesan, setPesan] = useState({ jenis: '', teks: '' })

  const muat = useCallback(async () => {
    if (!supabaseSiap) {
      setDaftar(contoh)
      return
    }
    // Pembaca publik memakai view v_testimoni (hanya nama, ulasan, tanggal).
    const { data, error } = await supabase.from('v_testimoni').select('nama,ulasan,tanggal')
    if (error) setGalat(error.message)
    else setDaftar(data)
  }, [])

  useEffect(() => {
    muat()
  }, [muat])

  async function kirimUlasan(e) {
    e.preventDefault()
    const teks = ulasan.trim()
    if (!teks || kirim) return
    setKirim(true)
    setPesan({ jenis: '', teks: '' })
    try {
      if (!supabaseSiap) throw new Error('Supabase belum dikonfigurasi, testimoni belum bisa disimpan.')
      // id_pengguna terisi otomatis oleh database (auth.uid()).
      const { error } = await supabase.from('testimoni').insert({ ulasan: teks })
      if (error) throw error
      setUlasan('')
      setPesan({ jenis: 'ok', teks: 'Terima kasih, testimoni kamu sudah terkirim.' })
      await muat()
    } catch (err) {
      setPesan({ jenis: 'galat', teks: err.message || 'Testimoni gagal dikirim. Coba lagi.' })
    } finally {
      setKirim(false)
    }
  }

  return (
    <section className="mx-auto max-w-3xl p-4">
      <h1 className="text-2xl font-bold">Testimoni</h1>

      {user ? (
        <form onSubmit={kirimUlasan} className="mt-4 rounded-lg border bg-white p-4">
          <label htmlFor="ulasan" className="text-sm font-semibold">
            Tulis testimoni
          </label>
          <textarea
            id="ulasan"
            value={ulasan}
            onChange={(e) => setUlasan(e.target.value)}
            maxLength={MAKS}
            rows={3}
            required
            placeholder="Ceritakan pengalamanmu membeli di sini"
            className="mt-2 w-full rounded border p-2 text-sm"
          />
          <div className="mt-2 flex items-center justify-between gap-3">
            <span className="text-xs text-gray-500">
              {ulasan.length}/{MAKS}
            </span>
            <button
              disabled={kirim || !ulasan.trim()}
              className="rounded bg-pink-600 px-4 py-2 text-sm font-medium text-white hover:bg-pink-700 disabled:bg-gray-300"
            >
              {kirim ? 'Mengirim...' : 'Kirim testimoni'}
            </button>
          </div>
          {pesan.teks && (
            <p
              role={pesan.jenis === 'galat' ? 'alert' : 'status'}
              className={`mt-3 rounded p-2 text-sm ${pesan.jenis === 'galat' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-800'}`}
            >
              {pesan.teks}
            </p>
          )}
        </form>
      ) : (
        <p className="mt-4 rounded-lg border bg-white p-4 text-sm text-gray-600">
          Hanya pengguna yang sudah masuk yang bisa mengirim testimoni.{' '}
          <Link to="/login" state={{ dari: '/testimoni' }} className="text-pink-600 underline">
            Masuk
          </Link>{' '}
          atau{' '}
          <Link to="/daftar" className="text-pink-600 underline">
            daftar
          </Link>
          .
        </p>
      )}

      {galat && <p className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700">Gagal memuat testimoni: {galat}</p>}
      {!galat && daftar === null && <p className="mt-4 text-sm text-gray-500">Memuat testimoni...</p>}
      {daftar?.length === 0 && <p className="mt-4 text-sm text-gray-600">Belum ada testimoni. Jadilah yang pertama.</p>}

      <ul className="mt-4 space-y-3">
        {daftar?.map((t, i) => (
          <li key={`${t.tanggal}-${t.nama}-${i}`} className="rounded-lg border bg-white p-4">
            <p className="text-sm">{t.ulasan}</p>
            <p className="mt-2 text-xs text-gray-500">
              {t.nama || 'Pelanggan'} - {tanggal(t.tanggal)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}
