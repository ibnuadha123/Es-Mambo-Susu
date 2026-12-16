import Ikon from './komponen/Ikon.jsx'
import JudulHalaman from './komponen/JudulHalaman.jsx'
import { langkahReseller } from './dataToko.js'
import { buatLinkWhatsapp } from './whatsapp.js'

const pesanReseller = 'Halo, saya tertarik menjadi reseller Es Mambo Susu. Boleh minta informasi lebih lanjut?'

const opsiBayar = [
  {
    judul: 'Bayar DP dulu',
    teks: 'Amankan pesananmu dengan membayar uang muka lebih dulu, lalu lunasi sisanya sesuai kesepakatan dengan penjual.',
    warna: 'bg-stroberi-100 text-stroberi-600'
  },
  {
    judul: 'Lunas saat diambil',
    teks: 'Tidak mau bayar di awal? Kamu bisa membayar lunas ketika pesanan diambil di toko.',
    warna: 'bg-langit-100 text-langit-700'
  }
]

function TombolReseller({ className = '' }) {
  return (
    <a
      href={buatLinkWhatsapp(pesanReseller)}
      target="_blank"
      rel="noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-base font-extrabold transition-all hover:-translate-y-0.5 ${className}`}
    >
      <Ikon nama="whatsapp" className="h-5 w-5" />
      Jadi Reseller
    </a>
  )
}

export default function Reseller() {
  return (
    <>
      <JudulHalaman
        label="INFO RESELLER"
        judul="Jualan bareng Es Mambo Susu"
        deskripsi="Mulai usaha kecil dengan produk yang disukai banyak orang. Pembayaran fleksibel, caranya mudah."
      >
        <TombolReseller className="bg-stroberi-500 text-white shadow-lg shadow-stroberi-500/30 hover:bg-stroberi-600" />
      </JudulHalaman>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <h2 className="text-3xl font-extrabold sm:text-4xl">Pilihan pembayaran</h2>
        <p className="mt-2 text-lg text-cokelat-lembut">Pilih yang paling sesuai dengan kondisimu.</p>

        <ul className="mt-8 grid gap-5 md:grid-cols-2">
          {opsiBayar.map(item => (
            <li
              key={item.judul}
              className="rounded-3xl border border-stroberi-100 bg-white p-7 shadow-sm"
            >
              <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${item.warna}`}>
                <Ikon nama="centang" className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-2xl font-bold">{item.judul}</h3>
              <p className="mt-2 leading-relaxed text-cokelat-lembut">{item.teks}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <h2 className="text-3xl font-extrabold sm:text-4xl">Cara jadi reseller</h2>

          <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {langkahReseller.map((item, index) => (
              <li key={item.judul} className="relative rounded-3xl bg-krim p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-stroberi-500 font-display text-lg font-extrabold text-white">
                  {index + 1}
                </span>
                <h3 className="mt-4 text-xl font-bold">{item.judul}</h3>
                <p className="mt-2 text-sm leading-relaxed text-cokelat-lembut">{item.teks}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="relative overflow-hidden rounded-3xl bg-cokelat px-6 py-12 text-center sm:px-12">
          <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-stroberi-500/30" aria-hidden="true" />
          <div className="absolute -bottom-12 -right-8 h-48 w-48 rounded-full bg-langit-500/30" aria-hidden="true" />
          <div className="relative">
            <h2 className="text-3xl font-extrabold text-white sm:text-4xl">Siap mulai berjualan?</h2>
            <p className="mx-auto mt-3 max-w-xl text-lg text-white/80">
              Klik tombol di bawah dan ngobrol langsung dengan penjual lewat WhatsApp.
            </p>
            <TombolReseller className="mt-7 bg-mangga text-cokelat hover:scale-105" />
          </div>
        </div>
      </section>
    </>
  )
}
