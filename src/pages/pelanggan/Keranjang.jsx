import { Link } from 'react-router-dom'
import { rupiah } from '../../lib/format.js'
import { PEMESANAN_ONLINE } from './config.js'
import { hapus, totalHarga, ubahJumlah, useKeranjang } from './keranjangStore.js'
import useSinkronKeranjang from './useSinkronKeranjang.js'

export default function Keranjang() {
  const items = useKeranjang()
  const catatan = useSinkronKeranjang(items.map((i) => i.id_produk))

  if (!PEMESANAN_ONLINE) {
    return (
      <section className="mx-auto max-w-2xl p-6 text-center">
        <h1 className="text-2xl font-bold">Keranjang</h1>
        <p className="mt-3 text-sm text-gray-600">Pemesanan online belum dibuka. Silakan datang langsung ke toko.</p>
        <Link to="/katalog" className="mt-4 inline-block text-pink-600 underline">
          Lihat katalog
        </Link>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-3xl p-4">
      <h1 className="text-2xl font-bold">Keranjang</h1>

      {catatan.length > 0 && (
        <ul className="mt-3 space-y-1 rounded bg-amber-50 p-3 text-sm text-amber-800" role="status">
          {catatan.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      )}

      {items.length === 0 ? (
        <div className="mt-6 text-center text-sm text-gray-600">
          <p>Keranjang masih kosong.</p>
          <Link to="/katalog" className="mt-2 inline-block text-pink-600 underline">
            Pilih produk di katalog
          </Link>
        </div>
      ) : (
        <>
          <ul className="mt-4 divide-y rounded-lg border bg-white">
            {items.map((i) => (
              <li key={i.id_produk} className="flex items-center gap-3 p-3">
                <img
                  src={i.foto || `https://placehold.co/400x300?text=${encodeURIComponent(i.nama)}`}
                  alt=""
                  className="size-16 shrink-0 rounded object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{i.nama}</p>
                  <p className="text-sm text-gray-600">{rupiah(i.harga)}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <button
                      aria-label={`Kurangi ${i.nama}`}
                      onClick={() => ubahJumlah(i.id_produk, i.jumlah - 1)}
                      className="size-8 rounded border text-lg leading-none"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={i.stok}
                      value={i.jumlah}
                      aria-label={`Jumlah ${i.nama}`}
                      onChange={(e) => ubahJumlah(i.id_produk, Number(e.target.value))}
                      className="h-8 w-14 rounded border text-center text-sm"
                    />
                    <button
                      aria-label={`Tambah ${i.nama}`}
                      disabled={i.jumlah >= i.stok}
                      onClick={() => ubahJumlah(i.id_produk, i.jumlah + 1)}
                      className="size-8 rounded border text-lg leading-none disabled:text-gray-300"
                    >
                      +
                    </button>
                    <span className="text-xs text-gray-500">maks. {i.stok}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">{rupiah(i.jumlah * i.harga)}</p>
                  <button onClick={() => hapus(i.id_produk)} className="mt-1 text-xs text-red-600 underline">
                    Hapus
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-center justify-between rounded-lg border bg-white p-4">
            <span className="text-sm text-gray-600">Total</span>
            <span className="text-lg font-bold text-pink-600">{rupiah(totalHarga(items))}</span>
          </div>
          <Link
            to="/checkout"
            className="mt-4 block rounded bg-pink-600 py-3 text-center font-medium text-white hover:bg-pink-700"
          >
            Lanjut ke checkout
          </Link>
        </>
      )}
    </section>
  )
}
