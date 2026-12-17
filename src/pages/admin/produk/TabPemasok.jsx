import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase.js'

const kosong = { nama: '', no_hp: '', alamat: '' }

export default function TabPemasok() {
  const [daftar, setDaftar] = useState([])
  const [memuat, setMemuat] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState(null)
  const [menyimpan, setMenyimpan] = useState(false)
  const [pesanForm, setPesanForm] = useState('')

  async function muat() {
    setMemuat(true)
    setError('')
    const { data, error } = await supabase.from('pemasok').select('*').order('nama')
    if (error) setError(error.message)
    else setDaftar(data)
    setMemuat(false)
  }

  useEffect(() => {
    muat()
  }, [])

  async function simpan(e) {
    e.preventDefault()
    setMenyimpan(true)
    setPesanForm('')
    const data = {
      nama: form.nama.trim(),
      no_hp: form.no_hp.trim() || null,
      alamat: form.alamat.trim() || null,
    }
    const { error } = form.id_pemasok
      ? await supabase.from('pemasok').update(data).eq('id_pemasok', form.id_pemasok)
      : await supabase.from('pemasok').insert(data)
    setMenyimpan(false)
    if (error) {
      setPesanForm(error.message)
      return
    }
    setForm(null)
    muat()
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setForm(kosong)}
        className="mt-4 rounded bg-gray-900 px-3 py-2 text-sm text-white"
      >
        + Tambah Pemasok
      </button>

      {form && (
        <form onSubmit={simpan} className="mt-4 grid grid-cols-1 gap-3 rounded border bg-white p-4 text-sm md:grid-cols-2">
          <label className="grid min-w-0 gap-1">
            Nama
            <input
              required
              maxLength={100}
              value={form.nama}
              onChange={(e) => setForm({ ...form, nama: e.target.value })}
              className="w-full min-w-0 rounded border p-2"
            />
          </label>
          <label className="grid min-w-0 gap-1">
            No. HP (opsional)
            <input
              maxLength={20}
              value={form.no_hp}
              onChange={(e) => setForm({ ...form, no_hp: e.target.value })}
              className="w-full min-w-0 rounded border p-2"
            />
          </label>
          <label className="grid min-w-0 gap-1 md:col-span-2">
            Alamat (opsional)
            <textarea
              rows="2"
              value={form.alamat}
              onChange={(e) => setForm({ ...form, alamat: e.target.value })}
              className="w-full min-w-0 rounded border p-2"
            />
          </label>
          {pesanForm && <p className="text-red-600 md:col-span-2">{pesanForm}</p>}
          <div className="flex gap-2 md:col-span-2">
            <button
              type="submit"
              disabled={menyimpan}
              className="rounded bg-pink-600 px-3 py-2 text-white disabled:opacity-50"
            >
              {menyimpan ? 'Menyimpan...' : 'Simpan'}
            </button>
            <button type="button" onClick={() => setForm(null)} className="rounded border px-3 py-2">
              Batal
            </button>
          </div>
        </form>
      )}

      {memuat && <p className="mt-4 text-sm text-gray-500">Memuat...</p>}
      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      {!memuat && !error && (
        <div className="mt-4 overflow-x-auto rounded border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2">Nama</th>
                <th className="p-2">No. HP</th>
                <th className="p-2">Alamat</th>
                <th className="p-2">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {daftar.map((p) => (
                <tr key={p.id_pemasok} className="border-t">
                  <td className="p-2">{p.nama}</td>
                  <td className="p-2">{p.no_hp ?? '-'}</td>
                  <td className="p-2">{p.alamat ?? '-'}</td>
                  <td className="p-2">
                    <button
                      type="button"
                      onClick={() => setForm({ ...p, no_hp: p.no_hp ?? '', alamat: p.alamat ?? '' })}
                      className="rounded border px-2 py-1"
                    >
                      Ubah
                    </button>
                  </td>
                </tr>
              ))}
              {daftar.length === 0 && (
                <tr>
                  <td colSpan="4" className="p-4 text-center text-gray-500">
                    Belum ada pemasok.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}