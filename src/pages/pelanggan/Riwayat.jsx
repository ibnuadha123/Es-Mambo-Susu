import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { supabase, supabaseSiap } from '../../lib/supabase.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { detail_pesanan, pembayaran, pesanan as pesananContoh, produk } from '../../data/contoh.js'
import { rupiah, tanggal } from '../../lib/format.js'

const STATUS = {
  menunggu: ['Menunggu', 'bg-amber-100 text-amber-800'],
  diproses: ['Diproses', 'bg-blue-100 text-blue-800'],
  siap_diambil: ['Siap diambil', 'bg-purple-100 text-purple-800'],
  selesai: ['Selesai', 'bg-green-100 text-green-800'],
  dibatalkan: ['Dibatalkan', 'bg-gray-200 text-gray-700'],
}
const METODE = { tunai: 'Tunai', qris: 'QRIS' }
const BAYAR = { belum_bayar: 'Belum bayar', lunas: 'Lunas' }

// Bentuk data contoh disamakan dengan hasil query Supabase.
function dataContoh(idPengguna) {
  return pesananContoh
    .filter((p) => p.id_pengguna === idPengguna || p.jenis === 'online')
    .map((p) => ({
      ...p,
      detail_pesanan: detail_pesanan
        .filter((d) => d.id_pesanan === p.id_pesanan)
        .map((d) => ({ ...d, produk: { nama: produk.find((x) => x.id_produk === d.id_produk)?.nama } })),
      pembayaran: pembayaran.find((b) => b.id_pesanan === p.id_pesanan) ?? null,
    }))
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
}

export default function Riwayat() {
  const { user } = useAuth()
  const { state } = useLocation()
  const [daftar, setDaftar] = useState(null)
  const [galat, setGalat] = useState('')

  useEffect(() => {
    if (!user) return
    let batal = false
    async function muat() {
      if (!supabaseSiap) {
        setDaftar(dataContoh(user.id))
        return
      }
      const { data, error } = await supabase
        .from('pesanan')
        .select(
          'id_pesanan,tanggal,status,detail_pesanan(id_produk,jumlah,harga_satuan,produk(nama)),pembayaran(metode,status,jumlah)',
        )
        .eq('id_pengguna', user.id)
        .order('tanggal', { ascending: false })
      if (batal) return
      if (error) setGalat(error.message)
      else setDaftar(data)
    }
    muat()
    return () => {
      batal = true
    }
  }, [user])

  return (
    <section className="mx-auto max-w-3xl p-4">
      <h1 className="text-2xl font-bold">Riwayat Pesanan</h1>

      {state?.baru && (
        <p className="mt-3 rounded bg-green-50 p-3 text-sm text-green-800" role="status">
          Pesanan #{state.baru} berhasil dibuat. Pantau statusnya di bawah ini.
        </p>
      )}
      {galat && <p className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700">Gagal memuat riwayat: {galat}</p>}
      {!galat && daftar === null && <p className="mt-4 text-sm text-gray-500">Memuat riwayat...</p>}
      {daftar?.length === 0 && (
        <div className="mt-4 text-sm text-gray-600">
          <p>Belum ada pesanan.</p>
          <Link to="/katalog" className="text-pink-600 underline">
            Mulai pesan dari katalog
          </Link>
        </div>
      )}

      <ul className="mt-4 space-y-3">
        {daftar?.map((p) => {
          const [label, warna] = STATUS[p.status] ?? [p.status, 'bg-gray-100 text-gray-700']
          const total = p.detail_pesanan.reduce((n, d) => n + d.jumlah * d.harga_satuan, 0)
          return (
            <li key={p.id_pesanan} className="rounded-lg border bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">Pesanan #{p.id_pesanan}</p>
                  <p className="text-xs text-gray-500">{tanggal(p.tanggal)}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${warna}`}>{label}</span>
              </div>
              <ul className="mt-3 space-y-1 text-sm">
                {p.detail_pesanan.map((d) => (
                  <li key={d.id_produk} className="flex justify-between gap-3">
                    <span>
                      {d.produk?.nama ?? `Produk #${d.id_produk}`} <span className="text-gray-500">x {d.jumlah}</span>
                    </span>
                    <span>{rupiah(d.jumlah * d.harga_satuan)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex flex-wrap justify-between gap-2 border-t pt-3 text-sm">
                <span className="text-gray-600">
                  {p.pembayaran ? `${METODE[p.pembayaran.metode]} - ${BAYAR[p.pembayaran.status]}` : 'Pembayaran belum tercatat'}
                </span>
                <span className="font-bold">{rupiah(total)}</span>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
