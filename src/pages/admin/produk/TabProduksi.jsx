import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase.js'
import { rupiah } from '../../../lib/format.js'

const hariIni = () => new Date().toLocaleDateString('en-CA')
const formKosong = () => ({ id_produk: '', tanggal: hariIni(), jumlah: '', biaya: '' })

export default function TabProduksi() {
  const [riwayat, setRiwayat] = useState([])
  const [produk, setProduk] = useState([])
  const [memuat, setMemuat] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState(null)
  const [menyimpan, setMenyimpan] = useState(false)
  const [pesanForm, setPesanForm] = useState('')

  async function muat() {
    setMemuat(true)
    setError('')
    const [r, p] = await Promise.all([
      supabase
        .from('produksi')
        .select('id_produksi, tanggal, jumlah, biaya, produk(nama)')
        .order('id_produksi', { ascending: false }),
      supabase.from('produk').select('id_produk, nama, aktif').order('nama'),
    ])
    const galat = r.error || p.error
    if (galat) setError(galat.message)
    else {
      setRiwayat(r.data)
      setProduk(p.data)
    }
    setMemuat(false)
  }

  useEffect(() => {
    muat()
  }, [])

  async function simpan(e) {
    e.preventDefault()
    setMenyimpan(true)
    setPesanForm('')
    const { error } = await supabase.from('produksi').insert({
      id_produk: Number(form.id_produk),
      tanggal: form.tanggal,
      jumlah: Number(form.jumlah),
      biaya: Number(form.biaya),
    })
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
        onClick={() => setForm(formKosong())}
        className="mt-4 rounded bg-gray-900 px-3 py-2 text-sm text-white"
      >
        + Catat Produksi
      </button>

      {form && (
        <form onSubmit={simpan} className="mt-4 grid grid-cols-1 gap-3 rounded border bg-white p-4 text-sm md:grid-cols-2">
          <label className="grid min-w-0 gap-1">
            Produk
            <select
              required
              value={form.id_produk}
              onChange={(e) => setForm({ ...form, id_produk: e.target.value })}
              className="w-full min-w-0 rounded border p-2"
            >
              <option value="">Pilih produk</option>
              {produk.map((p) => (
                <option key={p.id_produk} value={p.id_produk}>
                  {p.nama}
                  {!p.aktif && ' (nonaktif)'}
                </option>
              ))}
            </select>
          </label>
          <label className="grid min-w-0 gap-1">
            Tanggal
            <input
              required
              type="date"
              value={form.tanggal}
              onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
              className="w-full min-w-0 rounded border p-2"
            />
          </label>
          <label className="grid min-w-0 gap-1">
            Jumlah dibuat
            <input
              required
              type="number"
              min="1"
              value={form.jumlah}
              onChange={(e) => setForm({ ...form, jumlah: e.target.value })}
              className="w-full min-w-0 rounded border p-2"
            />
          </label>
          <label className="grid min-w-0 gap-1">
            Total biaya produksi (Rp)
            <input
              required
              type="number"
              min="0"
              value={form.biaya}
              onChange={(e) => setForm({ ...form, biaya: e.target.value })}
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
                <th className="p-2">Tanggal</th>
                <th className="p-2">Produk</th>
                <th className="p-2">Jumlah</th>
                <th className="p-2">Total biaya</th>
              </tr>
            </thead>
            <tbody>
              {riwayat.map((r) => (
                <tr key={r.id_produksi} className="border-t">
                  <td className="p-2">{r.tanggal}</td>
                  <td className="p-2">{r.produk?.nama}</td>
                  <td className="p-2">{r.jumlah}</td>
                  <td className="p-2">{rupiah(r.biaya)}</td>
                </tr>
              ))}
              {riwayat.length === 0 && (
                <tr>
                  <td colSpan="4" className="p-4 text-center text-gray-500">
                    Belum ada catatan produksi.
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