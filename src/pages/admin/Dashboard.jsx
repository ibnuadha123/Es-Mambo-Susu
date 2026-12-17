import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase.js'
import { rupiah } from '../../lib/format.js'

const BATAS_STOK = 10
const hariIni = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' })

const labelStatus = {
  menunggu: 'Menunggu',
  diproses: 'Diproses',
  siap_diambil: 'Siap diambil',
  selesai: 'Selesai',
  dibatalkan: 'Dibatalkan',
}

const warnaStatus = {
  menunggu: 'bg-yellow-100 text-yellow-800',
  diproses: 'bg-blue-100 text-blue-800',
  siap_diambil: 'bg-purple-100 text-purple-800',
  selesai: 'bg-green-100 text-green-800',
  dibatalkan: 'bg-gray-200 text-gray-600',
}

async function muatRingkasan() {
  const tgl = hariIni()
  const [laporan, aktif, belumBayar, stok, terbaru] = await Promise.all([
    supabase.from('v_laporan_penjualan').select('tanggal, pendapatan').gte('tanggal', tgl.slice(0, 8) + '01').lte('tanggal', tgl),
    supabase.from('pesanan').select('id_pesanan', { count: 'exact', head: true }).in('status', ['menunggu', 'diproses', 'siap_diambil']),
    supabase.from('pembayaran').select('id_pembayaran', { count: 'exact', head: true }).eq('status', 'belum_bayar'),
    supabase.from('produk').select('id_produk, nama, stok').eq('aktif', true).lte('stok', BATAS_STOK).order('stok'),
    supabase.from('pesanan').select('id_pesanan, jenis, tanggal, status, profiles(nama)').order('tanggal', { ascending: false }).limit(5),
  ])
  const gagal = [laporan, aktif, belumBayar, stok, terbaru].find((r) => r.error)
  if (gagal) throw gagal.error

  const total = (rows) => rows.reduce((s, r) => s + r.pendapatan, 0)
  return {
    hariIni: total(laporan.data.filter((r) => r.tanggal === tgl)),
    bulanIni: total(laporan.data),
    pesananAktif: aktif.count ?? 0,
    belumBayar: belumBayar.count ?? 0,
    stokMenipis: stok.data,
    terbaru: terbaru.data,
  }
}

function Kartu({ judul, nilai, ke }) {
  return (
    <Link to={ke} className="rounded-lg border bg-white p-3 hover:border-pink-300">
      <p className="text-sm text-gray-500">{judul}</p>
      <p className="text-lg font-bold">{nilai}</p>
    </Link>
  )
}

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    muatRingkasan().then(setData).catch((e) => setError(e.message))
  }, [])

  return (
    <div className="p-4 md:p-6">
      <h1 className="mb-4 text-xl font-bold">Dashboard</h1>

      {error && <p className="mb-3 rounded bg-red-50 p-3 text-sm text-red-700">Gagal memuat dashboard: {error}</p>}
      {!data && !error && <p className="text-sm text-gray-500">Memuat ringkasan...</p>}

      {data && (
        <>
          <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            <Kartu judul="Pendapatan hari ini" nilai={rupiah(data.hariIni)} ke="/admin/laporan" />
            <Kartu judul="Pendapatan bulan ini" nilai={rupiah(data.bulanIni)} ke="/admin/laporan" />
            <Kartu judul="Pesanan perlu diproses" nilai={data.pesananAktif} ke="/admin/pesanan" />
            <Kartu judul="Belum dibayar" nilai={data.belumBayar} ke="/admin/pembayaran" />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <section>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="font-bold">Pesanan terbaru</h2>
                <Link to="/admin/pesanan" className="text-sm text-pink-600 hover:underline">Lihat semua</Link>
              </div>
              {data.terbaru.length === 0 ? (
                <p className="text-sm text-gray-500">Belum ada pesanan.</p>
              ) : (
                <ul className="divide-y rounded-lg border bg-white text-sm">
                  {data.terbaru.map((p) => (
                    <li key={p.id_pesanan} className="flex items-center justify-between gap-3 p-3">
                      <div className="min-w-0">
                        <p className="truncate font-medium">
                          #{p.id_pesanan} · {p.jenis === 'langsung' ? 'Penjualan langsung' : p.profiles?.nama || 'Pelanggan'}
                        </p>
                        <p className="text-gray-500">
                          {new Date(p.tanggal).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                        </p>
                      </div>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${warnaStatus[p.status]}`}>
                        {labelStatus[p.status]}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="font-bold">Stok menipis (≤ {BATAS_STOK})</h2>
                <Link to="/admin/stok" className="text-sm text-pink-600 hover:underline">Kelola stok</Link>
              </div>
              {data.stokMenipis.length === 0 ? (
                <p className="text-sm text-gray-500">Semua stok produk aktif aman.</p>
              ) : (
                <ul className="divide-y rounded-lg border bg-white text-sm">
                  {data.stokMenipis.map((p) => (
                    <li key={p.id_produk} className="flex justify-between gap-3 p-3">
                      <span className="truncate">{p.nama}</span>
                      <span className={`shrink-0 font-bold ${p.stok === 0 ? 'text-red-600' : 'text-yellow-700'}`}>
                        {p.stok === 0 ? 'Habis' : p.stok}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  )
}
