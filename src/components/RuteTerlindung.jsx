import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function Memuat() {
  return <p className="p-6 text-center text-sm text-gray-500">Memuat...</p>
}

// Hanya untuk pengguna yang sudah login. Dipakai sebagai rute pembungkus di App.jsx.
export function ProtectedRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Memuat />
  if (!user) return <Navigate to="/login" replace state={{ dari: location.pathname }} />
  return <Outlet />
}

// Hanya untuk admin (profiles.peran = 'admin').
export function AdminRoute() {
  const { user, isAdmin, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Memuat />
  if (!user) return <Navigate to="/login" replace state={{ dari: location.pathname }} />
  if (!isAdmin) {
    return (
      <section className="mx-auto max-w-md p-6 text-center">
        <h1 className="text-xl font-bold">Akses ditolak</h1>
        <p className="mt-2 text-sm text-gray-600">Halaman ini hanya untuk admin.</p>
        <Link to="/" className="mt-4 inline-block text-pink-600 underline">
          Kembali ke beranda
        </Link>
      </section>
    )
  }
  return <Outlet />
}
