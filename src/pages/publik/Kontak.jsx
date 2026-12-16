import { Link } from 'react-router-dom'
import Ikon from './komponen/Ikon.jsx'
import JudulHalaman from './komponen/JudulHalaman.jsx'
import { toko } from './dataToko.js'
import { buatLinkWhatsapp } from './whatsapp.js'

const daftarKontak = [
  {
    id: 'telepon',
    ikon: 'telepon',
    judul: 'Telepon',
    nilai: toko.telepon,
    href: `tel:${toko.telepon}`,
    aksi: 'Hubungi sekarang',
    warna: 'bg-stroberi-100 text-stroberi-600'
  },
  {
    id: 'whatsapp',
    ikon: 'whatsapp',
    judul: 'WhatsApp',
    nilai: `+${toko.whatsapp}`,
    href: buatLinkWhatsapp('Halo, saya ingin bertanya tentang Es Mambo Susu.'),
    aksi: 'Kirim pesan',
    warna: 'bg-emerald-100 text-emerald-700',
    eksternal: true
  }
]

export default function Kontak() {
  return (
    <>
      <JudulHalaman
        label="KONTAK"
        judul="Hubungi kami"
        deskripsi="Punya pertanyaan, ingin pesan dalam jumlah banyak, atau sekadar menyapa? Pilih cara yang paling nyaman untukmu."
      />

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <ul className="grid gap-5 sm:grid-cols-2">
          {daftarKontak.map(item => (
            <li key={item.id}>
              <a
                href={item.href}
                target={item.eksternal ? '_blank' : undefined}
                rel={item.eksternal ? 'noreferrer' : undefined}
                className="group flex h-full items-center gap-5 rounded-3xl border border-stroberi-100 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-stroberi-500/10"
              >
                <span
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${item.warna}`}
                >
                  <Ikon nama={item.ikon} className="h-7 w-7" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-cokelat-lembut">{item.judul}</span>
                  <span className="block truncate font-display text-xl font-bold">{item.nilai}</span>
                  <span className="mt-1 inline-flex items-center gap-1 text-sm font-extrabold text-stroberi-600">
                    {item.aksi}
                    <Ikon
                      nama="panah"
                      className="h-4 w-4 transition-transform group-hover:translate-x-1"
                    />
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-col gap-4 rounded-3xl bg-langit-50 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold">Cari jawaban cepat?</h2>
            <p className="mt-1 text-cokelat-lembut">
              Cara pesan, pembayaran, dan pengambilan sudah dijelaskan di halaman FAQ.
            </p>
          </div>
          <Link
            to="/faq"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-langit-700 px-6 py-3 text-sm font-extrabold text-white transition-colors hover:bg-cokelat"
          >
            Buka FAQ
            <Ikon nama="panah" className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-5 flex items-start gap-4 rounded-3xl bg-stroberi-50 p-6">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-stroberi-600">
            <Ikon nama="lokasi" className="h-6 w-6" />
          </span>
          <div>
            <h2 className="text-xl font-bold">Datang langsung</h2>
            <p className="mt-1 leading-relaxed text-cokelat-lembut">{toko.alamat}</p>
          </div>
        </div>
      </section>
    </>
  )
}