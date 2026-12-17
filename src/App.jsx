import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import PublikLayout from './layouts/PublikLayout.jsx'

// Publik (Dinda)
import Beranda from './pages/publik/Beranda.jsx'
import Galeri from './pages/publik/Galeri.jsx'
import Lokasi from './pages/publik/Lokasi.jsx'
import Kontak from './pages/publik/Kontak.jsx'
import Reseller from './pages/publik/Reseller.jsx'
// Pelanggan (Ezer)
import Katalog from './pages/pelanggan/Katalog.jsx'
import Keranjang from './pages/pelanggan/Keranjang.jsx'
import Checkout from './pages/pelanggan/Checkout.jsx'
import Riwayat from './pages/pelanggan/Riwayat.jsx'
import Testimoni from './pages/pelanggan/Testimoni.jsx'
// Ibnu
import Login from './pages/auth/Login.jsx'
import Register from './pages/auth/Register.jsx'
import Faq from './pages/Faq.jsx'
import NotFound from './pages/NotFound.jsx'

// Halaman admin dimuat terpisah (lazy) agar pengunjung tidak mengunduh kodenya.
const AdminLayout = lazy(() => import('./layouts/AdminLayout.jsx'))
const Dashboard = lazy(() => import('./pages/admin/Dashboard.jsx'))
// Admin produk (Udin)
const Produk = lazy(() => import('./pages/admin/produk/Produk.jsx'))
const Stok = lazy(() => import('./pages/admin/produk/Stok.jsx'))
// Admin penjualan (Naufal)
const Pesanan = lazy(() => import('./pages/admin/penjualan/Pesanan.jsx'))
const PenjualanLangsung = lazy(() => import('./pages/admin/penjualan/PenjualanLangsung.jsx'))
const Pembayaran = lazy(() => import('./pages/admin/penjualan/Pembayaran.jsx'))
const Laporan = lazy(() => import('./pages/admin/penjualan/Laporan.jsx'))

const Memuat = <p className="p-6 text-sm text-gray-500">Memuat...</p>
import { ProtectedRoute, AdminRoute } from './components/RuteTerlindung.jsx'

// Checkout dan riwayat wajib login; /admin/* wajib peran admin.
// Data login: const { user, profile, isAdmin } = useAuth() dari './context/AuthContext.jsx'
export default function App() {
  return (
    <Suspense fallback={Memuat}>
    <Routes>
      <Route element={<PublikLayout />}>
        <Route path="/" element={<Beranda />} />
        <Route path="/galeri" element={<Galeri />} />
        <Route path="/lokasi" element={<Lokasi />} />
        <Route path="/kontak" element={<Kontak />} />
        <Route path="/reseller" element={<Reseller />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/login" element={<Login />} />
        <Route path="/daftar" element={<Register />} />

        <Route path="/katalog" element={<Katalog />} />
        <Route path="/keranjang" element={<Keranjang />} />
        <Route path="/testimoni" element={<Testimoni />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/riwayat" element={<Riwayat />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>

      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="produk" element={<Produk />} />
          <Route path="stok" element={<Stok />} />
          <Route path="pesanan" element={<Pesanan />} />
          <Route path="penjualan-langsung" element={<PenjualanLangsung />} />
          <Route path="pembayaran" element={<Pembayaran />} />
          <Route path="laporan" element={<Laporan />} />
        </Route>
      </Route>
    </Routes>
    </Suspense>
  )
}
