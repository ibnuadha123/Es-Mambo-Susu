import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase.js'
import { rupiah, tanggal } from '../../../lib/format.js'

const satu = (x) => (Array.isArray(x) ? x[0] : x)

export default function Pembayaran() {
  const [data, setData] = useState([])
  const [metode, setMetode] = useState('tunai')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const muat = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('pembayaran')
      .select('id_pembayaran, metode, jumlah, status, waktu_bayar, pesanan(id_pesanan, jenis, tanggal, status)')
      .order('id_pembayaran', { ascending: false })
    if (error) setError(error.message)
    else setData(data)
    setLoading(false)
  }, [])

  useEffect(() => { muat() }, [muat])

  async function tandaiLunas(b) {
    setError('')
    // pembayaran lunas wajib punya waktu_bayar
    const { error } = await supabase
      .from('pembayaran')
      .update({ status: 'lunas', waktu_bayar: new Date().toISOString() })
      .eq('id_pembayaran', b.id_pembayaran)
    if (error) setError(error.message)
    muat()
  }

  const tampil = data.filter((b) => b.metode === metode)
  const jumlah = (st) => tampil.filter((b) => b.status === st).reduce((s, b) => s + b.jumlah, 0)

  return (
    <div className="p-4 md:p-6">
      <h1 className="mb-4 text-xl font-bold">Pembayaran</h1>

      <div className="mb-4 flex gap-2 text-sm">
        {['tunai', 'qris'].map((m) => (
          <button key={m} onClick={() => setMetode(m)}
            className={`rounded-full border px-4 py-1 ${metode === m ? 'border-pink-600 bg-pink-600 text-white' : 'bg-white'}`}>
            {m === 'qris' ? 'QRIS' : 'Tunai'}
          </button>
        ))}
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-lg border bg-white p-3"><p className="text-gray-500">Sudah lunas</p><p className="text-lg font-bold">{rupiah(jumlah('lunas'))}</p></div>
        <div className="rounded-lg border bg-white p-3"><p className="text-gray-500">Belum dibayar</p><p className="text-lg font-bold">{rupiah(jumlah('belum_bayar'))}</p></div>
      </div>

      {error && <p className="mb-3 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading && <p className="text-sm text-gray-500">Memuat pembayaran...</p>}
      {!loading && tampil.length === 0 && <p className="text-sm text-gray-500">Belum ada pembayaran {metode === 'qris' ? 'QRIS' : 'tunai'}.</p>}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[32rem] bg-white text-left text-sm">
          <thead className="border-b text-gray-500">
            <tr><th className="p-2">Pesanan</th><th className="p-2">Jumlah</th><th className="p-2">Status</th><th className="p-2">Waktu bayar</th><th className="p-2"></th></tr>
          </thead>
          <tbody>
            {tampil.map((b) => (
              <tr key={b.id_pembayaran} className="border-b">
                <td className="p-2">#{satu(b.pesanan)?.id_pesanan}</td>
                <td className="p-2">{rupiah(b.jumlah)}</td>
                <td className="p-2">{b.status === 'lunas' ? 'Lunas' : 'Belum bayar'}</td>
                <td className="p-2">{tanggal(b.waktu_bayar)}</td>
                <td className="p-2 text-right">
                  {b.status === 'belum_bayar' && (
                    <button onClick={() => tandaiLunas(b)} className="rounded bg-pink-600 px-3 py-1 text-white">Tandai lunas</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}