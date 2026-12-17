import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import TombolAkun from '../../components/TombolAkun.jsx'
import { menuUtama, toko } from './dataToko.js'
import Ikon from './komponen/Ikon.jsx'

function classTautan({ isActive }) {
  const dasar = 'rounded-full px-3 py-2 text-sm font-bold transition-colors'
  return isActive
    ? `${dasar} bg-stroberi-500 text-white shadow-sm`
    : `${dasar} text-cokelat-lembut hover:bg-stroberi-50 hover:text-stroberi-600`
}

function classTautanMobile({ isActive }) {
  const dasar = 'block rounded-xl px-4 py-3 text-base font-bold transition-colors'
  return isActive
    ? `${dasar} bg-stroberi-500 text-white`
    : `${dasar} text-cokelat hover:bg-stroberi-50`
}

function classKeranjang({ isActive }) {
  const dasar = 'inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors'
  return isActive
    ? `${dasar} bg-stroberi-500 text-white`
    : `${dasar} bg-stroberi-50 text-stroberi-600 hover:bg-stroberi-100`
}

export default function Navbar() {
  const [terbuka, setTerbuka] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  function tutupMenu() {
    setTerbuka(false)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-stroberi-100 bg-susu/90 backdrop-blur">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:font-bold"
      >
        Lewati ke konten
      </a>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" onClick={tutupMenu} className="flex shrink-0 items-center gap-2.5">
          <img src="/images/logo.svg" alt="" className="h-9 w-9" />
          <span className="font-display text-xl font-extrabold text-stroberi-600">
            {toko.nama}
          </span>
        </Link>

        <nav aria-label="Menu utama" className="hidden items-center gap-0.5 xl:flex">
          {menuUtama.map(item => (
            <NavLink key={item.to} to={item.to} end={item.end} className={classTautan}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-4 xl:flex">
          <NavLink to="/keranjang" aria-label="Keranjang" className={classKeranjang}>
            <Ikon nama="keranjang" />
          </NavLink>
          <TombolAkun className="text-sm font-bold text-stroberi-600 hover:underline" />
        </div>

        <button
          type="button"
          onClick={() => setTerbuka(prev => !prev)}
          aria-expanded={terbuka}
          aria-controls="menu-mobile"
          aria-label={terbuka ? 'Tutup menu' : 'Buka menu'}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-stroberi-50 text-stroberi-600 transition-colors hover:bg-stroberi-100 xl:hidden"
        >
          <Ikon nama={terbuka ? 'tutup' : 'menu'} className="h-6 w-6" />
        </button>
      </div>

      {terbuka && (
        <nav
          id="menu-mobile"
          aria-label="Menu utama"
          className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-stroberi-100 bg-susu px-4 pb-4 pt-2 xl:hidden"
        >
          <ul className="space-y-1">
            {menuUtama.map(item => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={tutupMenu}
                  className={classTautanMobile}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
            <li>
              <NavLink to="/keranjang" onClick={tutupMenu} className={classTautanMobile}>
                Keranjang
              </NavLink>
            </li>
          </ul>

          <div
            onClick={event => {
              if (event.target.closest('a')) tutupMenu()
            }}
            className="mt-3 border-t border-stroberi-100 px-4 pt-4 text-base font-bold text-cokelat"
          >
            <TombolAkun />
          </div>
        </nav>
      )}
    </header>
  )
}
