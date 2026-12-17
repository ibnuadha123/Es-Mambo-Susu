import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function TombolKeluar() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  async function keluar() {
    try {
      await logout()
    } finally {
      navigate('/', { replace: true })
    }
  }
  return (
    <button type="button" onClick={keluar} className="text-left text-pink-300 underline">
      Keluar
    </button>
  )
}

const menu = [
  ['/admin', 'Dashboard'],
  ['/admin/produk', 'Produk'],
  ['/admin/stok', 'Stok'],
  ['/admin/pesanan', 'Pesanan'],
  ['/admin/penjualan-langsung', 'Penjualan Langsung'],
  ['/admin/pembayaran', 'Pembayaran'],
  ['/admin/laporan', 'Laporan'],
  ['/', '← Ke situs'],
]

export default function AdminLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50 md:flex-row">
      <aside className="bg-gray-900 p-4 text-sm text-white md:w-56">
        <p className="mb-4 font-bold">Admin Es Mambo</p>
        <nav className="flex flex-wrap gap-3 md:flex-col">
          {menu.map(([to, label]) => (
            <NavLink key={to} to={to} end className={({ isActive }) => (isActive ? 'font-bold text-pink-300' : '')}>
              {label}
            </NavLink>
          ))}
          <TombolKeluar />
        </nav>
      </aside>
      <main className="min-w-0 flex-1">
        <Outlet />
      </main>
    </div>
  )
}
