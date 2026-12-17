import { useEffect, useRef, useState } from 'react'
import { supabase, supabaseSiap } from '../../lib/supabase.js'
import { produk as produkContoh } from '../../data/contoh.js'
import Ikon from './komponen/Ikon.jsx'
import JudulHalaman from './komponen/JudulHalaman.jsx'
import { fotoToko, jenisProduk, kategoriFoto } from './dataToko.js'

function classTombol(aktif, kecil) {
  const ukuran = kecil ? 'px-4 py-2 text-sm' : 'px-5 py-2.5 text-sm'
  return `rounded-full font-extrabold transition-colors ${ukuran} ${
    aktif
      ? 'bg-stroberi-500 text-white shadow-md shadow-stroberi-500/30'
      : 'bg-white text-cokelat-lembut ring-1 ring-stroberi-100 hover:bg-stroberi-50 hover:text-stroberi-600'
  }`
}

function jadikanFoto(baris) {
  return {
    id: `produk-${baris.id_produk}`,
    judul: baris.nama,
    jenis: baris.jenis,
    src: baris.foto
  }
}

export default function Galeri() {
  const [kategori, setKategori] = useState(kategoriFoto[0].id)
  const [jenis, setJenis] = useState(jenisProduk[0].id)
  const [terpilih, setTerpilih] = useState(null)
  const [fotoProduk, setFotoProduk] = useState(() =>
    supabaseSiap
      ? []
      : produkContoh.filter(item => item.aktif && item.foto).map(jadikanFoto)
  )
  const [status, setStatus] = useState(supabaseSiap ? 'memuat' : 'siap')
  const tombolTutup = useRef(null)

  useEffect(() => {
    if (!supabaseSiap) return

    let dibatalkan = false

    supabase
      .from('produk')
      .select('id_produk, nama, jenis, foto')
      .eq('aktif', true)
      .not('foto', 'is', null)
      .order('nama')
      .then(({ data, error }) => {
        if (dibatalkan) return
        if (error) {
          setStatus('gagal')
          return
        }
        setFotoProduk(data.filter(item => item.foto).map(jadikanFoto))
        setStatus('siap')
      })

    return () => {
      dibatalkan = true
    }
  }, [])

  const daftar =
    kategori === 'produk' ? fotoProduk.filter(item => item.jenis === jenis) : fotoToko
  const jumlah = daftar.length
  const besar = jumlah <= 2
  const memuat = kategori === 'produk' && status === 'memuat'
  const gagal = kategori === 'produk' && status === 'gagal'
  const terbuka = terpilih !== null
  const aktif = terbuka ? daftar[terpilih] : null
  const labelJenis = jenisProduk.find(item => item.id === jenis).label

  useEffect(() => {
    if (!terbuka) return

    function handleKey(e) {
      if (e.key === 'Escape') setTerpilih(null)
      if (e.key === 'ArrowLeft') setTerpilih(prev => (prev - 1 + jumlah) % jumlah)
      if (e.key === 'ArrowRight') setTerpilih(prev => (prev + 1) % jumlah)
    }

    const overflowAwal = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    tombolTutup.current?.focus()
    window.addEventListener('keydown', handleKey)

    return () => {
      document.body.style.overflow = overflowAwal
      window.removeEventListener('keydown', handleKey)
    }
  }, [terbuka, jumlah])

  function pilihKategori(id) {
    setKategori(id)
    setTerpilih(null)
  }

  function pilihJenis(id) {
    setJenis(id)
    setTerpilih(null)
  }

  let kolom = 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
  if (besar) kolom = jumlah === 1 ? 'mx-auto max-w-2xl grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'

  let pesan = null
  if (memuat) pesan = 'Memuat foto produk...'
  else if (gagal) pesan = 'Foto produk belum bisa dimuat. Coba lagi beberapa saat lagi.'
  else if (jumlah === 0) pesan = `Belum ada foto untuk ${labelJenis}.`

  return (
    <>
      <JudulHalaman
        label="GALERI"
        judul="Intip produk dan suasana toko"
        deskripsi="Lihat berbagai es mambo, minuman, snack, serta suasana toko kami."
      />

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="flex flex-col items-center gap-3">
          <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Kategori galeri">
            {kategoriFoto.map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => pilihKategori(item.id)}
                aria-pressed={kategori === item.id}
                className={classTombol(kategori === item.id, false)}
              >
                {item.label}
              </button>
            ))}
          </div>

          {kategori === 'produk' && (
            <div
              className="flex flex-wrap justify-center gap-2 rounded-full bg-stroberi-50 p-1.5"
              role="group"
              aria-label="Jenis produk"
            >
              {jenisProduk.map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => pilihJenis(item.id)}
                  aria-pressed={jenis === item.id}
                  className={classTombol(jenis === item.id, true)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {pesan ? (
          <p
            role={gagal ? 'alert' : 'status'}
            className="mt-8 rounded-2xl bg-white p-8 text-center text-cokelat-lembut"
          >
            {pesan}
          </p>
        ) : (
          <>
            <p className="mt-6 text-center text-sm text-cokelat-lembut" aria-live="polite">
              Menampilkan {jumlah} foto
            </p>

            <ul className={`mt-6 grid gap-3 sm:gap-5 ${kolom}`}>
              {daftar.map((item, index) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => setTerpilih(index)}
                    aria-label={`Perbesar foto: ${item.judul}`}
                    className={`group relative block aspect-[4/3] w-full overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-stroberi-100 ${
                      besar ? 'sm:rounded-3xl' : ''
                    }`}
                  >
                    <img
                      src={item.src}
                      alt={item.judul}
                      width="600"
                      height="450"
                      loading="lazy"
                      style={item.posisi ? { objectPosition: item.posisi } : undefined}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <span
                      className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-cokelat/80 to-transparent pt-8 text-left font-bold text-white ${
                        besar ? 'px-5 pb-4 text-base sm:text-lg' : 'px-3 pb-2.5 text-xs sm:text-sm'
                      }`}
                    >
                      {item.judul}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {aktif && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={aktif.judul}
          className="fixed inset-0 z-50 flex items-center justify-center bg-cokelat/90 p-4"
          onClick={() => setTerpilih(null)}
        >
          <figure
            className="relative w-full max-w-3xl"
            onClick={e => e.stopPropagation()}
          >
            <img
              src={aktif.src}
              alt={aktif.judul}
              className="max-h-[75vh] w-full rounded-2xl bg-white object-contain"
            />
            <figcaption className="mt-3 text-center font-bold text-white">
              {aktif.judul}
              <span className="ml-2 text-sm font-normal text-white/60">
                {terpilih + 1} / {jumlah}
              </span>
            </figcaption>

            <button
              ref={tombolTutup}
              type="button"
              onClick={() => setTerpilih(null)}
              aria-label="Tutup foto"
              className="absolute -top-3 right-0 flex h-11 w-11 items-center justify-center rounded-full bg-white text-cokelat shadow-lg transition-transform hover:scale-110 sm:-right-5"
            >
              <Ikon nama="tutup" />
            </button>

            {jumlah > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setTerpilih((terpilih - 1 + jumlah) % jumlah)}
                  aria-label="Foto sebelumnya"
                  className="absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-cokelat shadow-lg transition-transform hover:scale-110"
                >
                  <Ikon nama="kiri" className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={() => setTerpilih((terpilih + 1) % jumlah)}
                  aria-label="Foto berikutnya"
                  className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-cokelat shadow-lg transition-transform hover:scale-110"
                >
                  <Ikon nama="kanan" className="h-6 w-6" />
                </button>
              </>
            )}
          </figure>
        </div>
      )}
    </>
  )
}
