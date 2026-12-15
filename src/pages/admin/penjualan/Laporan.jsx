import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase.js'
import { rupiah } from '../../../lib/format.js'

// Tanggal hari ini (zona Jakarta) dalam format YYYY-MM-DD
const hariIni = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' })
const awalBulan = () => hariIni().slice(0, 8) + '01'

export default function Laporan() {
  const [dari, setDari] = useState(awalBulan())
  const [sampai, setSampai] = useState(hariIni())
  const [metode, setMetode] = useState('semua')
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const muat = useCallback(async () => {
    setLoading(true)
    setError('')
    let q = supabase
      .from('v_laporan_penjualan')
      .select('tanggal, metode, transaksi, pendapatan')
      .gte('tanggal', dari)
      .lte('tanggal', sampai)
      .order('tanggal', { ascending: false })
    if (metode !== 'semua') q = q.eq('metode', metode)
    const { data, error } = await q
    if (error) setError(error.message)
    else setData(data)
    setLoading(false)
  }, [dari, sampai, metode])

  useEffect(() => { muat() }, [muat])

  const jumlah = (f, m) => data.filter((r) => !m || r.metode === m).reduce((s, r) => s + r[f], 0)

  return (
    <div className="p-4 md:p-6">
      <h1 className="mb-4 text-xl font-bold">Laporan penjualan</h1>

      <div className="mb-4 flex flex-wrap items-end gap-3 text-sm">
        <label className="grid gap-1">Dari
          <input type="date" value={dari} max={sampai} onChange={(e) => setDari(e.target.value)} className="rounded border px-2 py-1" />
        </label>
        <label className="grid gap-1">Sampai
          <input type="date" value={sampai} min={dari} onChange={(e) => setSampai(e.target.value)} className="rounded border px-2 py-1" />
        </label>
        <label className="grid gap-1">Metode bayar
          <select value={metode} onChange={(e) => setMetode(e.target.value)} className="rounded border px-2 py-1">
            <option value="semua">Semua</option>
            <option value="tunai">Tunai</option>
            <option value="qris">QRIS</option>
          </select>
        </label>
      </div>

      {error && <p className="mb-3 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="mb-4 grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
        {[
          ['Total pendapatan', rupiah(jumlah('pendapatan'))],
          ['Jumlah transaksi', jumlah('transaksi')],
          ['Tunai', rupiah(jumlah('pendapatan', 'tunai'))],
          ['QRIS', rupiah(jumlah('pendapatan', 'qris'))],
        ].map(([judul, nilai]) => (
          <div key={judul} className="rounded-lg border bg-white p-3"><p className="text-gray-500">{judul}</p><p className="text-lg font-bold">{nilai}</p></div>
        ))}
      </div>

      {loading && <p className="text-sm text-gray-500">Memuat laporan...</p>}
      {!loading && data.length === 0 && <p className="text-sm text-gray-500">Tidak ada pembayaran lunas pada rentang tanggal ini.</p>}

      {data.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[28rem] bg-white text-left text-sm">
            <thead className="border-b text-gray-500">
              <tr><th className="p-2">Tanggal</th><th className="p-2">Metode</th><th className="p-2">Transaksi</th><th className="p-2 text-right">Pendapatan</th></tr>
            </thead>
            <tbody>
              {data.map((r) => (
                <tr key={r.tanggal + r.metode} className="border-b">
                  <td className="p-2">{new Date(r.tanggal).toLocaleDateString('id-ID', { dateStyle: 'medium' })}</td>
                  <td className="p-2">{r.metode === 'qris' ? 'QRIS' : 'Tunai'}</td>
                  <td className="p-2">{r.transaksi}</td>
                  <td className="p-2 text-right">{rupiah(r.pendapatan)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}