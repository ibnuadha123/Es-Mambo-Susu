import { Link } from 'react-router-dom'
import BannerPromo from './komponen/BannerPromo.jsx'
import Ikon from './komponen/Ikon.jsx'
import { rasa, sorotan, toko } from './dataToko.js'

export default function Beranda() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="absolute -left-24 top-10 h-64 w-64 rounded-full bg-langit-100/60" aria-hidden="true" />
        <div className="absolute right-0 top-0 h-72 w-72 rounded-full bg-mangga/20" aria-hidden="true" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 sm:px-6 md:grid-cols-2 md:py-20">
          <div>
            <span className="inline-block rounded-full bg-stroberi-100 px-4 py-1.5 text-xs font-extrabold tracking-[0.15em] text-stroberi-700">
              SELAMAT DATANG
            </span>
            <h1 className="mt-5 text-5xl font-extrabold text-cokelat sm:text-6xl">
              Es mambo susu yang{' '}
              <span className="text-stroberi-500">segar dan manis</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-cokelat-lembut">
              {toko.nama} menyajikan es mambo, minuman dingin, dan snack untuk menemani harimu.
              Mampir ke toko kami di Medan atau jadi reseller dan mulai berjualan.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/katalog"
                className="inline-flex items-center gap-2 rounded-full bg-stroberi-500 px-7 py-3.5 text-base font-extrabold text-white shadow-lg shadow-stroberi-500/30 transition-all hover:-translate-y-0.5 hover:bg-stroberi-600"
              >
                Lihat Katalog
                <Ikon nama="panah" className="h-5 w-5" />
              </Link>
              <Link
                to="/lokasi"
                className="inline-flex items-center gap-2 rounded-full border-2 border-stroberi-500 px-7 py-3 text-base font-extrabold text-stroberi-600 transition-colors hover:bg-stroberi-50"
              >
                <Ikon nama="lokasi" className="h-5 w-5" />
                Kunjungi Toko
              </Link>
            </div>
          </div>

          <div className="mx-auto w-full max-w-sm md:max-w-md">
            <img
              src="/images/hero.svg"
              alt="Ilustrasi es mambo susu"
              width="520"
              height="520"
              className="w-full"
            />
          </div>
        </div>
      </section>

      <BannerPromo />

      <section id="tentang" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24">
        <div className="grid gap-10 md:grid-cols-5 md:gap-14">
          <div className="md:col-span-2">
            <span className="text-xs font-extrabold tracking-[0.2em] text-stroberi-600">
              TENTANG KAMI
            </span>
            <h2 className="mt-3 text-4xl font-extrabold sm:text-5xl">
              Dibuat dengan susu, dijual dengan senyum
            </h2>
          </div>

          <div className="space-y-4 text-lg leading-relaxed text-cokelat-lembut md:col-span-3">
            <p>
              {toko.nama} adalah toko es dan camilan yang menyajikan es mambo dengan rasa susu
              yang lembut. Kami ingin setiap pelanggan pulang dengan perasaan segar dan puas,
              mulai dari anak-anak sampai orang tua.
            </p>
            <p>
              Selain es mambo, kami juga menjual minuman dan snack pilihan. Sebagian produk
              kami buat sendiri, sebagian lagi kami ambil dari pemasok terpercaya agar kualitas
              dan harganya tetap terjaga.
            </p>
            <p>
              Kami juga terbuka untuk kamu yang ingin berjualan. Lewat program reseller, kamu
              bisa mulai usaha kecil dengan cara yang mudah dan fleksibel.
            </p>
          </div>
        </div>

        <ul className="mt-12 grid gap-5 sm:grid-cols-3">
          {sorotan.map((item, index) => (
            <li
              key={item.judul}
              className="rounded-3xl border border-stroberi-100 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-stroberi-500/10"
            >
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-2xl font-display text-xl font-extrabold ${
                  index === 0
                    ? 'bg-stroberi-100 text-stroberi-600'
                    : index === 1
                      ? 'bg-langit-100 text-langit-700'
                      : 'bg-mangga/30 text-cokelat'
                }`}
              >
                {index + 1}
              </span>
              <h3 className="mt-4 text-2xl font-bold">{item.judul}</h3>
              <p className="mt-2 leading-relaxed text-cokelat-lembut">{item.teks}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24">
        <div className="rounded-3xl bg-stroberi-50 px-6 py-10 text-center sm:px-12">
          <span className="text-xs font-extrabold tracking-[0.2em] text-stroberi-600">
            PILIHAN RASA
          </span>
          <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">Rasa favoritmu pasti ada</h2>
          <ul className="mt-7 flex flex-wrap justify-center gap-2.5">
            {rasa.map(item => (
              <li
                key={item}
                className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-stroberi-700 shadow-sm ring-1 ring-stroberi-100"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24">
        <div className="relative overflow-hidden rounded-3xl bg-cokelat px-6 py-12 text-center sm:px-12">
          <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-stroberi-500/30" aria-hidden="true" />
          <div className="absolute -bottom-12 -right-8 h-48 w-48 rounded-full bg-langit-500/30" aria-hidden="true" />
          <div className="relative">
            <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
              Mau jualan es mambo susu?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-lg text-white/80">
              Pelajari cara jadi reseller kami. Bisa bayar DP dulu atau lunas saat pesanan diambil.
            </p>
            <Link
              to="/reseller"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-mangga px-8 py-3.5 text-base font-extrabold text-cokelat transition-transform hover:scale-105"
            >
              Lihat Info Reseller
              <Ikon nama="panah" className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
