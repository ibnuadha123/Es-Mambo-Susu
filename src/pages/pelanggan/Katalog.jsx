import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase, supabaseSiap } from '../../lib/supabase.js'
import { produk as contoh } from '../../data/contoh.js'
import { rupiah } from '../../lib/format.js'
import { PEMESANAN_ONLINE } from './config.js'
import { jumlahDi, tambah, totalItem, useKeranjang } from './keranjangStore.js'

const JENIS = [
  ['semua', 'Semua'],
  ['es', 'Es'],
  ['minuman', 'Minuman'],
  ['snack', 'Snack'],
]

export default function Katalog() {
  const [daftar, setDaftar] = useState(null) // null = memuat
  const [galat, setGalat] = useState('')
  const [jenis, setJenis] = useState('semua')
  const keranjang = useKeranjang()

  useEffect(() => {
    let batal = false
    async function muat() {
      if (!supabaseSiap) {
        setDaftar(contoh.filter((p) => p.aktif))
        return
      }
      const { data, error } = await supabase
        .from('produk')
        .select('id_produk,nama,jenis,harga,stok,foto,aktif')
        .eq('aktif', true) // hanya produk aktif
        .order('nama')
      if (batal) return
      if (error) setGalat(error.message)
      else setDaftar(data)
    }
    muat()
    return () => {
      batal = true
    }
  }, [])

  const tampil = (daftar ?? []).filter((p) => jenis === 'semua' || p.jenis === jenis)
  const banyak = totalItem(keranjang)

  return (
    <section className="mx-auto max-w-5xl p-4 pb-24">
      <h1 className="text-2xl font-bold">Katalog Produk</h1>
      <p className="mt-1 text-sm text-gray-600">Es mambo, minuman, dan snack. Stok 0 ditandai habis.</p>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Jenis produk">
        {JENIS.map(([nilai, label]) => (
          <button
            key={nilai}
            role="tab"
            aria-selected={jenis === nilai}
            onClick={() => setJenis(nilai)}
            className={`shrink-0 rounded-full border px-4 py-1.5 text-sm ${
              jenis === nilai ? 'border-pink-600 bg-pink-600 text-white' : 'bg-white text-gray-700 hover:bg-pink-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {galat && <p className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700">Gagal memuat produk: {galat}</p>}
      {!galat && daftar === null && <p className="mt-6 text-sm text-gray-500">Memuat produk...</p>}
      {daftar && tampil.length === 0 && <p className="mt-6 text-sm text-gray-500">Belum ada produk di kategori ini.</p>}

      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {tampil.map((p) => {
          const habis = p.stok <= 0
          const dikeranjang = jumlahDi(keranjang, p.id_produk)
          const penuh = dikeranjang >= p.stok
          return (
            <li key={p.id_produk} className="flex flex-col overflow-hidden rounded-lg border bg-white">
              <img
                src={p.foto || `https://placehold.co/400x300?text=${encodeURIComponent(p.nama)}`}
                alt={p.nama}
                loading="lazy"
                className={`aspect-[4/3] w-full object-cover ${habis ? 'opacity-50 grayscale' : ''}`}
              />
              <div className="flex flex-1 flex-col gap-1 p-3">
                <h2 className="text-sm font-semibold leading-snug">{p.nama}</h2>
                <p className="font-bold text-pink-600">{rupiah(p.harga)}</p>
                <p className={`text-xs ${habis ? 'text-red-600' : 'text-green-700'}`}>
                  {habis ? 'Habis' : `Tersedia (stok ${p.stok})`}
                </p>
                {PEMESANAN_ONLINE && (
                  <button
                    disabled={habis || penuh}
                    onClick={() => tambah(p)}
                    className="mt-auto rounded bg-pink-600 px-3 py-2 text-sm font-medium text-white hover:bg-pink-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                  >
                    {habis ? 'Habis' : penuh ? 'Stok maksimal' : dikeranjang ? `Tambah (${dikeranjang})` : 'Tambah ke keranjang'}
                  </button>
                )}
              </div>
            </li>
          )
        })}
      </ul>

      {PEMESANAN_ONLINE && banyak > 0 && (
        <Link
          to="/keranjang"
          className="fixed inset-x-4 bottom-4 mx-auto max-w-md rounded-full bg-pink-600 py-3 text-center font-medium text-white shadow-lg hover:bg-pink-700"
        >
          Lihat keranjang ({banyak} barang)
        </Link>
      )}
    </section>
  )
}
