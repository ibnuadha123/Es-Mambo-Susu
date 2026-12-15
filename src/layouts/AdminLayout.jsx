import { NavLink, Outlet } from 'react-router-dom'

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
        </nav>
      </aside>
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  )
}
