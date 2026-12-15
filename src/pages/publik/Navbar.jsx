import { NavLink } from 'react-router-dom'
import TombolAkun from '../../components/TombolAkun.jsx'

// Bagian Dinda: silakan dirombak. Daftar tautan di bawah mengikuti rute di App.jsx.
const menu = [
  ['/', 'Beranda'],
  ['/katalog', 'Katalog'],
  ['/galeri', 'Galeri'],
  ['/lokasi', 'Lokasi'],
  ['/kontak', 'Kontak'],
  ['/reseller', 'Reseller'],
  ['/testimoni', 'Testimoni'],
  ['/faq', 'FAQ'],
  ['/keranjang', 'Keranjang'],
]

export default function Navbar() {
  return (
    <nav className="border-b bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap gap-4 p-4 text-sm">
        {menu.map(([to, label]) => (
          <NavLink key={to} to={to} end className={({ isActive }) => (isActive ? 'font-bold text-pink-600' : '')}>
            {label}
          </NavLink>
        ))}
        {/* Dari Ibnu: Masuk / Riwayat / Admin / Keluar sesuai status login */}
        <TombolAkun />
      </div>
    </nav>
  )
}
