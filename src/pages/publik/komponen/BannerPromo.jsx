import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { promo } from '../dataToko.js'
import Ikon from './Ikon.jsx'

export default function BannerPromo() {
  const [aktif, setAktif] = useState(0)
  const [dijeda, setDijeda] = useState(false)

  useEffect(() => {
    const kurangiGerak = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (dijeda || kurangiGerak) return

    const timer = setInterval(() => {
      setAktif(prev => (prev + 1) % promo.length)
    }, 5000)

    return () => clearInterval(timer)
  }, [aktif, dijeda])

  function sebelumnya() {
    setAktif(prev => (prev - 1 + promo.length) % promo.length)
  }

  function berikutnya() {
    setAktif(prev => (prev + 1) % promo.length)
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Banner promosi"
      className="mx-auto max-w-6xl px-4 sm:px-6"
      onMouseEnter={() => setDijeda(true)}
      onMouseLeave={() => setDijeda(false)}
      onFocus={() => setDijeda(true)}
      onBlur={() => setDijeda(false)}
    >
      <div className="relative overflow-hidden rounded-3xl shadow-lg shadow-stroberi-500/10">
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${aktif * 100}%)` }}
        >
          {promo.map((item, index) => (
            <article
              key={item.id}
              aria-roledescription="slide"
              aria-label={`${index + 1} dari ${promo.length}`}
              aria-hidden={index !== aktif}
              className={`relative flex min-h-[260px] w-full shrink-0 flex-col justify-center bg-gradient-to-br ${item.warna} px-6 py-10 text-white sm:min-h-[300px] sm:px-20`}
            >
              <div className="absolute -right-10 -top-10 h-52 w-52 rounded-full bg-white/10" aria-hidden="true" />
              <div className="absolute -bottom-16 right-24 h-44 w-44 rounded-full bg-white/10" aria-hidden="true" />
              <div className="relative max-w-xl">
                <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold tracking-[0.15em]">
                  {item.label}
                </span>
                <h2 className="mt-4 text-3xl font-extrabold sm:text-5xl">{item.judul}</h2>
                <p className="mt-3 text-base leading-relaxed text-white/90 sm:text-lg">
                  {item.teks}
                </p>
                <Link
                  to={item.tautan}
                  tabIndex={index === aktif ? 0 : -1}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-extrabold text-stroberi-600 transition-transform hover:scale-105"
                >
                  {item.aksi}
                  <Ikon nama="panah" className="h-4 w-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        <button
          type="button"
          onClick={sebelumnya}
          aria-label="Promo sebelumnya"
          className="absolute left-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-stroberi-600 shadow transition-colors hover:bg-white sm:flex"
        >
          <Ikon nama="kiri" className="h-6 w-6" />
        </button>
        <button
          type="button"
          onClick={berikutnya}
          aria-label="Promo berikutnya"
          className="absolute right-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-stroberi-600 shadow transition-colors hover:bg-white sm:flex"
        >
          <Ikon nama="kanan" className="h-6 w-6" />
        </button>

        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
          {promo.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setAktif(index)}
              aria-label={`Tampilkan promo ${index + 1}`}
              aria-current={index === aktif}
              className={`h-2.5 rounded-full transition-all ${
                index === aktif ? 'w-8 bg-white' : 'w-2.5 bg-white/50 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}