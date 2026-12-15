import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase, supabaseSiap } from '../../lib/supabase.js'
import { rupiah } from '../../lib/format.js'
import { PEMESANAN_ONLINE } from './config.js'
import { kosongkan, totalHarga, useKeranjang } from './keranjangStore.js'
import useSinkronKeranjang from './useSinkronKeranjang.js'

const METODE = [
  ['tunai', 'Tunai', 'Bayar tunai ke penjual.'],
  ['qris', 'QRIS', 'Bayar lewat QRIS.'],
]

export default function Checkout() {
  const items = useKeranjang()
  const catatan = useSinkronKeranjang(items.map((i) => i.id_produk))
  const navigate = useNavigate()
  const [metode, setMetode] = useState('tunai')
  const [kirim, setKirim] = useState(false)
  const [galat, setGalat] = useState('')

  if (!PEMESANAN_ONLINE || items.length === 0) {
    return (
      <section className="mx-auto max-w-2xl p-6 text-center">
        <h1 className="text-2xl font-bold">Checkout</h1>
        <p className="mt-3 text-sm text-gray-600">
          {PEMESANAN_ONLINE ? 'Keranjang masih kosong.' : 'Pemesanan online belum dibuka.'}
        </p>
        <Link to="/katalog" className="mt-4 inline-block text-pink-600 underline">
          Ke katalog
        </Link>
      </section>
    )
  }

  async function pesan() {
    if (kirim) return
    setKirim(true)
    setGalat('')
    try {
      if (!supabaseSiap) throw new Error('Supabase belum dikonfigurasi, pesanan belum bisa disimpan.')
      // Hanya id_produk dan jumlah. Harga dihitung server di fungsi checkout.
      const { data, error } = await supabase.rpc('checkout', {
        items: items.map((i) => ({ id_produk: i.id_produk, jumlah: i.jumlah })),
        metode,
      })
      if (error) throw error
      kosongkan()
      navigate('/riwayat', { replace: true, state: { baru: data } })
    } catch (e) {
      setGalat(e.message || 'Pesanan gagal disimpan. Coba lagi.')
      setKirim(false)
    }
  }

  return (
    <section className="mx-auto max-w-3xl p-4">
      <h1 className="text-2xl font-bold">Checkout</h1>

      {catatan.length > 0 && (
        <ul className="mt-3 space-y-1 rounded bg-amber-50 p-3 text-sm text-amber-800" role="status">
          {catatan.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      )}

      <ul className="mt-4 divide-y rounded-lg border bg-white text-sm">
        {items.map((i) => (
          <li key={i.id_produk} className="flex justify-between gap-3 p-3">
            <span>
              {i.nama} <span className="text-gray-500">x {i.jumlah}</span>
            </span>
            <span className="font-medium">{rupiah(i.jumlah * i.harga)}</span>
          </li>
        ))}
        <li className="flex justify-between p-3 font-bold">
          <span>Total</span>
          <span className="text-pink-600">{rupiah(totalHarga(items))}</span>
        </li>
      </ul>

      <fieldset className="mt-4">
        <legend className="text-sm font-semibold">Metode pembayaran</legend>
        <div className="mt-2 grid grid-cols-2 gap-3">
          {METODE.map(([nilai, label, ket]) => (
            <label
              key={nilai}
              className={`cursor-pointer rounded-lg border bg-white p-3 text-sm ${
                metode === nilai ? 'border-pink-600 ring-1 ring-pink-600' : ''
              }`}
            >
              <input
                type="radio"
                name="metode"
                value={nilai}
                checked={metode === nilai}
                onChange={() => setMetode(nilai)}
                className="mr-2 accent-pink-600"
              />
              <span className="font-medium">{label}</span>
              <span className="mt-1 block text-xs text-gray-500">{ket}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <p className="mt-3 text-xs text-gray-500">
        Harga akhir dihitung ulang oleh sistem. Status pembayaran awalnya belum bayar sampai dicek admin.
      </p>
      {galat && (
        <p className="mt-3 rounded bg-red-50 p-3 text-sm text-red-700" role="alert">
          {galat}
        </p>
      )}

      <div className="mt-4 flex gap-3">
        <Link to="/keranjang" className="rounded border bg-white px-4 py-3 text-center text-sm">
          Kembali
        </Link>
        <button
          onClick={pesan}
          disabled={kirim}
          className="flex-1 rounded bg-pink-600 py-3 font-medium text-white hover:bg-pink-700 disabled:bg-gray-300"
        >
          {kirim ? 'Menyimpan pesanan...' : 'Buat pesanan'}
        </button>
      </div>
    </section>
  )
}
