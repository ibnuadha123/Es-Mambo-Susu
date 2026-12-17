import { Link } from 'react-router-dom'
import { menuUtama, toko } from './dataToko.js'
import { buatLinkWhatsapp } from './whatsapp.js'
import Ikon from './komponen/Ikon.jsx'

export default function Footer() {
  const tahun = new Date().getFullYear()

  return (
    <footer className="bg-cokelat text-white/80">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2.5">
            <img src="/images/logo.svg" alt="" className="h-9 w-9" />
            <span className="font-display text-xl font-extrabold text-white">
              {toko.nama}
            </span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed">
            {toko.slogan}. Es mambo, minuman, dan snack segar langsung dari toko kami.
          </p>
        </div>

        <nav aria-label="Menu footer">
          <h2 className="font-display text-lg font-bold text-white">Menu</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {menuUtama.map(item => (
              <li key={item.to}>
                <Link to={item.to} className="transition-colors hover:text-mangga">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-display text-lg font-bold text-white">Hubungi Kami</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-3">
              <Ikon nama="lokasi" className="mt-0.5 h-5 w-5 shrink-0 text-mangga" />
              <span>{toko.alamat}</span>
            </li>
            <li>
              <a
                href={`tel:${toko.telepon}`}
                className="flex items-center gap-3 transition-colors hover:text-mangga"
              >
                <Ikon nama="telepon" className="h-5 w-5 shrink-0 text-mangga" />
                {toko.telepon}
              </a>
            </li>
            <li>
              <a
                href={buatLinkWhatsapp('Halo, saya ingin bertanya tentang Es Mambo Susu.')}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 transition-colors hover:text-mangga"
              >
                <Ikon nama="whatsapp" className="h-5 w-5 shrink-0 text-mangga" />
                Chat WhatsApp
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-white/60">
        &copy; {tahun} {toko.nama}. Semua hak dilindungi.
      </div>
    </footer>
  )
}