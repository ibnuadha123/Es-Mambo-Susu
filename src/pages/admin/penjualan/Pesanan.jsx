import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase.js'
import { pesanError, rupiah, tanggal } from '../../../lib/format.js'

const STATUS = {
  menunggu: 'Menunggu',
  diproses: 'Diproses',
  siap_diambil: 'Siap diambil',
  selesai: 'Selesai',
  dibatalkan: 'Dibatalkan',
}

const satu = (x) => (Array.isArray(x) ? x[0] : x)
const total = (p) => (p.detail_pesanan ?? []).reduce((s, d) => s + d.jumlah * d.harga_satuan, 0)

export default function Pesanan() {
  const [data, setData] = useState([])
  const [filter, setFilter] = useState('semua')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [konfirmasi, setKonfirmasi] = useState(null) // { pesanan, status }

  const muat = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('pesanan')
      .select('id_pesanan, jenis, tanggal, status, profiles(nama), detail_pesanan(jumlah, harga_satuan, produk(nama)), pembayaran(metode, status)')
      .order('tanggal', { ascending: false })
    if (error) setError(error.message)
    else setData(data)
    setLoading(false)
  }, [])

  useEffect(() => { muat() }, [muat])

  async function ubah(pesanan, status) {
    setError('')
    const { error } = await supabase.from('pesanan').update({ status }).eq('id_pesanan', pesanan.id_pesanan)
    if (error) setError(pesanError(error)) // contoh: stok tidak cukup atau pesanan sudah selesai
    setKonfirmasi(null)
    muat()
  }

  function pilih(pesanan, status) {
    if (status === pesanan.status) return
    if (status === 'selesai') setKonfirmasi({ pesanan, status })
    else ubah(pesanan, status)
  }

  const tampil = filter === 'semua' ? data : data.filter((p) => p.status === filter)

  return (
    <div className="p-4 md:p-6">
      <h1 className="mb-4 text-xl font-bold">Pesanan</h1>

      <div className="mb-4 flex flex-wrap gap-2 text-sm">
        {['semua', ...Object.keys(STATUS)].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`rounded-full border px-3 py-1 ${filter === s ? 'border-pink-600 bg-pink-600 text-white' : 'bg-white'}`}
          >
            {s === 'semua' ? 'Semua' : STATUS[s]}
          </button>
        ))}
      </div>

      {error && <p className="mb-3 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading && <p className="text-sm text-gray-500">Memuat pesanan...</p>}
      {!loading && tampil.length === 0 && <p className="text-sm text-gray-500">Belum ada pesanan dengan status ini.</p>}

      <div className="grid gap-3">
        {tampil.map((p) => {
          const bayar = satu(p.pembayaran)
          const kunci = p.status === 'selesai'
          return (
            <div key={p.id_pesanan} className="rounded-lg border bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">Pesanan #{p.id_pesanan} · {p.jenis === 'online' ? 'Online' : 'Langsung di toko'}</p>
                  <p className="text-sm text-gray-500">
                    {tanggal(p.tanggal)} · {satu(p.profiles)?.nama || 'Tanpa akun'}
                  </p>
                </div>
                <select
                  value={p.status}
                  disabled={kunci}
                  onChange={(e) => pilih(p, e.target.value)}
                  className="rounded border px-2 py-1 text-sm disabled:bg-gray-100"
                  aria-label={`Status pesanan ${p.id_pesanan}`}
                >
                  {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>

              <ul className="mt-3 text-sm">
                {(p.detail_pesanan ?? []).map((d, i) => (
                  <li key={i}>{d.jumlah} × {satu(d.produk)?.nama} — {rupiah(d.jumlah * d.harga_satuan)}</li>
                ))}
              </ul>

              <p className="mt-3 text-sm">
                <span className="font-semibold">{rupiah(total(p))}</span>
                {bayar && <> · {bayar.metode === 'qris' ? 'QRIS' : 'Tunai'} · {bayar.status === 'lunas' ? 'Lunas' : 'Belum bayar'}</>}
              </p>
              {kunci && <p className="mt-1 text-xs text-gray-500">Pesanan selesai tidak bisa diubah lagi.</p>}
            </div>
          )
        })}
      </div>

      {konfirmasi && (
        <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-lg bg-white p-5">
            <h2 className="font-bold">Selesaikan pesanan #{konfirmasi.pesanan.id_pesanan}?</h2>
            <p className="mt-2 text-sm text-gray-600">
              Stok produk akan berkurang dan pesanan tidak bisa diubah lagi.
              {satu(konfirmasi.pesanan.pembayaran)?.status !== 'lunas' && ' Pembayaran pesanan ini belum lunas.'}
            </p>
            <div className="mt-4 flex justify-end gap-2 text-sm">
              <button onClick={() => setKonfirmasi(null)} className="rounded border px-3 py-1.5">Batal</button>
              <button onClick={() => ubah(konfirmasi.pesanan, konfirmasi.status)} className="rounded bg-pink-600 px-3 py-1.5 text-white">
                Ya, selesaikan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}