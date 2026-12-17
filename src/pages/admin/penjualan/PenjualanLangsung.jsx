import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase.js'
import { pesanError, rupiah } from '../../../lib/format.js'

export default function PenjualanLangsung() {
  const [produk, setProduk] = useState([])
  const [keranjang, setKeranjang] = useState({}) // { id_produk: jumlah }
  const [metode, setMetode] = useState('tunai')
  const [menyimpan, setMenyimpan] = useState(false)
  const [error, setError] = useState('')
  const [sukses, setSukses] = useState('')

  const muat = useCallback(async () => {
    const { data, error } = await supabase
      .from('produk')
      .select('id_produk, nama, harga, stok')
      .eq('aktif', true)
      .gt('stok', 0)
      .order('nama')
    if (error) setError(error.message)
    else setProduk(data)
  }, [])

  useEffect(() => { muat() }, [muat])

  const baris = produk.filter((p) => keranjang[p.id_produk] > 0)
  const total = baris.reduce((s, p) => s + p.harga * keranjang[p.id_produk], 0)

  function atur(p, jumlah) {
    const j = Math.max(0, Math.min(p.stok, jumlah)) // tidak boleh melebihi stok
    setKeranjang((k) => ({ ...k, [p.id_produk]: j }))
  }

  async function simpan() {
    setError('')
    setSukses('')
    if (baris.length === 0) return setError('Pilih minimal satu produk.')
    setMenyimpan(true)

    // Urutan: pesanan -> detail -> pembayaran -> status selesai
    const { data: ps, error: e1 } = await supabase.from('pesanan').insert({ jenis: 'langsung' }).select('id_pesanan').single()
    if (e1) { setMenyimpan(false); return setError(e1.message) }
    const id = ps.id_pesanan

    const gagal = async (pesan) => {
      await supabase.from('pesanan').delete().eq('id_pesanan', id) // bersihkan pesanan setengah jadi
      setError(pesan)
      setMenyimpan(false)
    }

    const { error: e2 } = await supabase.from('detail_pesanan').insert(
      baris.map((p) => ({ id_pesanan: id, id_produk: p.id_produk, jumlah: keranjang[p.id_produk], harga_satuan: p.harga })),
    )
    if (e2) return gagal(e2.message)

    const { error: e3 } = await supabase.from('pembayaran').insert({
      id_pesanan: id, metode, jumlah: total, status: 'lunas', waktu_bayar: new Date().toISOString(),
    })
    if (e3) return gagal(e3.message)

    const { error: e4 } = await supabase.from('pesanan').update({ status: 'selesai' }).eq('id_pesanan', id)
    if (e4) return gagal(pesanError(e4))

    setSukses(`Pesanan #${id} selesai, ${rupiah(total)} (${metode === 'qris' ? 'QRIS' : 'Tunai'}).`)
    setKeranjang({})
    setMenyimpan(false)
    muat()
  }

  return (
    <div className="p-4 md:p-6">
      <h1 className="mb-4 text-xl font-bold">Penjualan langsung</h1>
      {error && <p className="mb-3 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {sukses && <p className="mb-3 rounded bg-green-50 p-3 text-sm text-green-700">{sukses}</p>}

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="grid gap-2">
          {produk.length === 0 && <p className="text-sm text-gray-500">Tidak ada produk aktif yang stoknya tersedia.</p>}
          {produk.map((p) => (
            <div key={p.id_produk} className="flex items-center justify-between gap-3 rounded-lg border bg-white p-3">
              <div>
                <p className="font-medium">{p.nama}</p>
                <p className="text-sm text-gray-500">{rupiah(p.harga)} · stok {p.stok}</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => atur(p, (keranjang[p.id_produk] ?? 0) - 1)} className="h-8 w-8 rounded border" aria-label={`Kurangi ${p.nama}`}>−</button>
                <span className="w-6 text-center">{keranjang[p.id_produk] ?? 0}</span>
                <button onClick={() => atur(p, (keranjang[p.id_produk] ?? 0) + 1)} className="h-8 w-8 rounded border" aria-label={`Tambah ${p.nama}`}>+</button>
              </div>
            </div>
          ))}
        </div>

        <aside className="h-fit rounded-lg border bg-white p-4">
          <h2 className="mb-2 font-semibold">Ringkasan</h2>
          {baris.length === 0 && <p className="text-sm text-gray-500">Belum ada produk dipilih.</p>}
          <ul className="text-sm">
            {baris.map((p) => (
              <li key={p.id_produk} className="flex justify-between">
                <span>{keranjang[p.id_produk]} × {p.nama}</span>
                <span>{rupiah(p.harga * keranjang[p.id_produk])}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex justify-between border-t pt-3 font-bold"><span>Total</span><span>{rupiah(total)}</span></p>

          <div className="mt-3 flex gap-2 text-sm">
            {['tunai', 'qris'].map((m) => (
              <button key={m} onClick={() => setMetode(m)}
                className={`flex-1 rounded border py-1.5 ${metode === m ? 'border-pink-600 bg-pink-600 text-white' : ''}`}>
                {m === 'qris' ? 'QRIS' : 'Tunai'}
              </button>
            ))}
          </div>
          <button onClick={simpan} disabled={menyimpan || baris.length === 0}
            className="mt-3 w-full rounded bg-pink-600 py-2 text-white disabled:opacity-50">
            {menyimpan ? 'Menyimpan...' : 'Simpan penjualan'}
          </button>
        </aside>
      </div>
    </div>
  )
}