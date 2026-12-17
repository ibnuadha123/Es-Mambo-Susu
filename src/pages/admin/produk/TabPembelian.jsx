import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase.js'
import { rupiah } from '../../../lib/format.js'

const hariIni = () => new Date().toLocaleDateString('en-CA')
const barisKosong = { id_produk: '', jumlah: '', harga_beli: '' }
const formKosong = () => ({ id_pemasok: '', tanggal: hariIni(), item: [{ ...barisKosong }] })

export default function TabPembelian() {
  const [riwayat, setRiwayat] = useState([])
  const [pemasok, setPemasok] = useState([])
  const [produk, setProduk] = useState([])
  const [memuat, setMemuat] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState(null)
  const [menyimpan, setMenyimpan] = useState(false)
  const [pesanForm, setPesanForm] = useState('')

  async function muat() {
    setMemuat(true)
    setError('')
    const [r, s, p] = await Promise.all([
      supabase
        .from('pembelian')
        .select('id_pembelian, tanggal, pemasok(nama), detail_pembelian(jumlah, harga_beli, produk(nama))')
        .order('id_pembelian', { ascending: false }),
      supabase.from('pemasok').select('id_pemasok, nama').order('nama'),
      supabase.from('produk').select('id_produk, nama, aktif').order('nama'),
    ])
    const galat = r.error || s.error || p.error
    if (galat) setError(galat.message)
    else {
      setRiwayat(r.data)
      setPemasok(s.data)
      setProduk(p.data)
    }
    setMemuat(false)
  }

  useEffect(() => {
    muat()
  }, [])

  function ubahItem(i, kolom, nilai) {
    setForm({ ...form, item: form.item.map((b, n) => (n === i ? { ...b, [kolom]: nilai } : b)) })
  }

  function tambahBaris() {
    setForm({ ...form, item: [...form.item, { ...barisKosong }] })
  }

  function hapusBaris(i) {
    setForm({ ...form, item: form.item.filter((_, n) => n !== i) })
  }

  async function simpan(e) {
    e.preventDefault()
    setPesanForm('')
    const ids = form.item.map((b) => b.id_produk)
    if (new Set(ids).size !== ids.length) {
      setPesanForm('Satu produk hanya boleh muncul sekali per pembelian.')
      return
    }
    setMenyimpan(true)

    const { data: kepala, error: errKepala } = await supabase
      .from('pembelian')
      .insert({ id_pemasok: Number(form.id_pemasok), tanggal: form.tanggal })
      .select('id_pembelian')
      .single()
    if (errKepala) {
      setMenyimpan(false)
      setPesanForm(errKepala.message)
      return
    }

    const { error: errDetail } = await supabase.from('detail_pembelian').insert(
      form.item.map((b) => ({
        id_pembelian: kepala.id_pembelian,
        id_produk: Number(b.id_produk),
        jumlah: Number(b.jumlah),
        harga_beli: Number(b.harga_beli),
      })),
    )
    if (errDetail) {
      await supabase.from('pembelian').delete().eq('id_pembelian', kepala.id_pembelian)
      setMenyimpan(false)
      setPesanForm(errDetail.message)
      return
    }

    setMenyimpan(false)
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
        + Catat Pembelian
      </button>

      {form && (
        <form onSubmit={simpan} className="mt-4 grid grid-cols-1 gap-3 rounded border bg-white p-4 text-sm">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <label className="grid min-w-0 gap-1">
              Pemasok
              <select
                required
                value={form.id_pemasok}
                onChange={(e) => setForm({ ...form, id_pemasok: e.target.value })}
                className="w-full min-w-0 rounded border p-2"
              >
                <option value="">Pilih pemasok</option>
                {pemasok.map((s) => (
                  <option key={s.id_pemasok} value={s.id_pemasok}>
                    {s.nama}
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
          </div>

          <p className="font-bold">Rincian produk</p>
          {form.item.map((b, i) => (
            <div key={i} className="grid grid-cols-1 gap-2 md:grid-cols-4">
              <select
                required
                value={b.id_produk}
                onChange={(e) => ubahItem(i, 'id_produk', e.target.value)}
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
              <input
                required
                type="number"
                min="1"
                placeholder="Jumlah"
                value={b.jumlah}
                onChange={(e) => ubahItem(i, 'jumlah', e.target.value)}
                className="w-full min-w-0 rounded border p-2"
              />
              <input
                required
                type="number"
                min="1"
                placeholder="Harga beli per satuan (Rp)"
                value={b.harga_beli}
                onChange={(e) => ubahItem(i, 'harga_beli', e.target.value)}
                className="w-full min-w-0 rounded border p-2"
              />
              <button
                type="button"
                disabled={form.item.length === 1}
                onClick={() => hapusBaris(i)}
                className="rounded border px-2 py-1 disabled:opacity-40"
              >
                Hapus baris
              </button>
            </div>
          ))}
          <div>
            <button type="button" onClick={tambahBaris} className="rounded border px-3 py-1">
              + Tambah produk
            </button>
          </div>

          {pesanForm && <p className="text-red-600">{pesanForm}</p>}
          <div className="flex gap-2">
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
                <th className="p-2">Pemasok</th>
                <th className="p-2">Rincian</th>
                <th className="p-2">Total</th>
              </tr>
            </thead>
            <tbody>
              {riwayat.map((r) => (
                <tr key={r.id_pembelian} className="border-t align-top">
                  <td className="p-2">{r.tanggal}</td>
                  <td className="p-2">{r.pemasok?.nama}</td>
                  <td className="p-2">
                    {r.detail_pembelian.map((d, i) => (
                      <div key={i}>
                        {d.produk?.nama} × {d.jumlah} @ {rupiah(d.harga_beli)}
                      </div>
                    ))}
                  </td>
                  <td className="p-2">
                    {rupiah(r.detail_pembelian.reduce((jml, d) => jml + d.jumlah * d.harga_beli, 0))}
                  </td>
                </tr>
              ))}
              {riwayat.length === 0 && (
                <tr>
                  <td colSpan="4" className="p-4 text-center text-gray-500">
                    Belum ada pembelian.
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