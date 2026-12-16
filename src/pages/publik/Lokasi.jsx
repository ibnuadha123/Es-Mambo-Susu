import Ikon from './komponen/Ikon.jsx'
import JudulHalaman from './komponen/JudulHalaman.jsx'
import { toko } from './dataToko.js'
import { buatEmbedPeta, buatLinkPeta, buatLinkWhatsapp } from './whatsapp.js'

export default function Lokasi() {
  return (
    <>
      <JudulHalaman
        label="LOKASI"
        judul="Mampir ke toko kami"
        deskripsi="Temukan alamat, jam buka, dan petunjuk arah menuju Es Mambo Susu."
      />

      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-5">
        <div className="space-y-5 lg:col-span-2">
          <div className="rounded-3xl border border-stroberi-100 bg-white p-6 shadow-sm">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-stroberi-100 text-stroberi-600">
                <Ikon nama="lokasi" className="h-6 w-6" />
              </span>
              <div>
                <h2 className="text-xl font-bold">Alamat</h2>
                <p className="mt-1 leading-relaxed text-cokelat-lembut">{toko.alamat}</p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-stroberi-100 bg-white p-6 shadow-sm">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-langit-100 text-langit-700">
                <Ikon nama="jam" className="h-6 w-6" />
              </span>
              <div className="w-full">
                <h2 className="text-xl font-bold">Jam Buka</h2>
                <dl className="mt-2 divide-y divide-stroberi-100">
                  {toko.jamBuka.map(item => (
                    <div key={item.hari} className="flex justify-between gap-4 py-2">
                      <dt className="text-cokelat-lembut">{item.hari}</dt>
                      <dd className="font-bold">{item.jam}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
            <a
              href={buatLinkPeta()}
              target="_blank"
              rel="noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-stroberi-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-stroberi-500/30 transition-all hover:-translate-y-0.5 hover:bg-stroberi-600"
            >
              <Ikon nama="rute" className="h-5 w-5" />
              Buka di Google Maps
            </a>
            <a
              href={buatLinkWhatsapp('Halo, saya ingin bertanya lokasi Es Mambo Susu.')}
              target="_blank"
              rel="noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-stroberi-500 px-6 py-3 text-sm font-extrabold text-stroberi-600 transition-colors hover:bg-stroberi-50"
            >
              <Ikon nama="whatsapp" className="h-5 w-5" />
              Tanya via WhatsApp
            </a>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-stroberi-100 bg-white shadow-sm lg:col-span-3">
          <iframe
            title={`Peta lokasi ${toko.nama}`}
            src={buatEmbedPeta()}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            className="h-[360px] w-full border-0 sm:h-[460px] lg:h-full lg:min-h-[520px]"
          />
        </div>
      </section>
    </>
  )
}
