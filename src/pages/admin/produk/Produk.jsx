import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase.js'
import { rupiah } from '../../../lib/format.js'

export default function Produk() {
  const [daftar, setDaftar] = useState([])
  const [memuat, setMemuat] = useState(true)
  const [error, setError] = useState('')
  const kosong = { nama: '', jenis: 'es', harga: '', foto: '', berkas: null }
  const [form, setForm] = useState(null)
  const [menyimpan, setMenyimpan] = useState(false)
  const [pesanForm, setPesanForm] = useState('')

  async function muat() {
    setMemuat(true)
    setError('')
    const { data, error } = await supabase.from('produk').select('*').order('id_produk')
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

    let foto = form.foto.trim() || null
    if (form.berkas) {
      const ekstensi = form.berkas.name.split('.').pop().toLowerCase()
      const path = `${Date.now()}.${ekstensi}`
      const { error: errUpload } = await supabase.storage.from('produk-foto').upload(path, form.berkas)
      if (errUpload) {
        setMenyimpan(false)
        setPesanForm(errUpload.message)
        return
      }
      foto = supabase.storage.from('produk-foto').getPublicUrl(path).data.publicUrl
    }

    const data = {
      nama: form.nama.trim(),
      jenis: form.jenis,
      harga: Number(form.harga),
      foto,
    }
    const { error } = form.id_produk
      ? await supabase.from('produk').update(data).eq('id_produk', form.id_produk)
      : await supabase.from('produk').insert(data)
    setMenyimpan(false)
    if (error) {
      setPesanForm(error.code === '23505' ? 'Nama produk sudah dipakai.' : error.message)
      return
    }
    setForm(null)
    muat()
  }

  async function ubahAktif(p) {
    if (p.aktif && !window.confirm(`Nonaktifkan "${p.nama}"? Produk tidak akan tampil di katalog.`)) return
    const { error } = await supabase.from('produk').update({ aktif: !p.aktif }).eq('id_produk', p.id_produk)
    if (error) window.alert(error.message)
    else muat()
  }

  return (
    <section className="mx-auto max-w-5xl p-6">
      <h1 className="text-2xl font-bold">Kelola Produk</h1>
      <button
        type="button"
        onClick={() => setForm(kosong)}
        className="mt-4 rounded bg-gray-900 px-3 py-2 text-sm text-white"
      >
        + Tambah Produk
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
            Jenis
            <select
              value={form.jenis}
              onChange={(e) => setForm({ ...form, jenis: e.target.value })}
              className="w-full min-w-0 rounded border p-2"
            >
              <option value="es">Es</option>
              <option value="minuman">Minuman</option>
              <option value="snack">Snack</option>
            </select>
          </label>
          <label className="grid min-w-0 gap-1">
            Harga (Rp)
            <input
              required
              type="number"
              min="1"
              value={form.harga}
              onChange={(e) => setForm({ ...form, harga: e.target.value })}
              className="w-full min-w-0 rounded border p-2"
            />
          </label>
          <label className="grid min-w-0 gap-1">
            Foto (opsional, maks 2 MB)
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const berkas = e.target.files[0] ?? null
                if (berkas && berkas.size > 2 * 1024 * 1024) {
                  setPesanForm('Ukuran foto maksimal 2 MB.')
                  e.target.value = ''
                  return
                }
                setPesanForm('')
                setForm({ ...form, berkas })
              }}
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
                <th className="p-2">Foto</th>
                <th className="p-2">Nama</th>
                <th className="p-2">Jenis</th>
                <th className="p-2">Harga</th>
                <th className="p-2">Stok</th>
                <th className="p-2">Status</th>
                <th className="p-2">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {daftar.map((p) => (
                <tr key={p.id_produk} className="border-t">
                  <td className="p-2">
                    {p.foto && <img src={p.foto} alt={p.nama} className="h-12 w-16 rounded object-cover" />}
                  </td>
                  <td className="p-2">{p.nama}</td>
                  <td className="p-2">{p.jenis}</td>
                  <td className="p-2">{rupiah(p.harga)}</td>
                  <td className="p-2">{p.stok}</td>
                  <td className="p-2">{p.aktif ? 'Aktif' : 'Nonaktif'}</td>
                  <td className="p-2">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setForm({ ...p, harga: String(p.harga), foto: p.foto ?? '', berkas: null })}
                        className="rounded border px-2 py-1"
                      >
                        Ubah
                      </button>
                      <button type="button" onClick={() => ubahAktif(p)} className="rounded border px-2 py-1">
                        {p.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {daftar.length === 0 && (
                <tr>
                  <td colSpan="7" className="p-4 text-center text-gray-500">
                    Belum ada produk.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}