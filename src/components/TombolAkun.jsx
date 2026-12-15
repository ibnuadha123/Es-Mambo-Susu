import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

// Tautan akun untuk navbar: "Masuk" bila belum login; Riwayat, Admin, dan Keluar bila sudah.
export default function TombolAkun({ className = '' }) {
  const { user, profile, isAdmin, loading, logout } = useAuth()
  const navigate = useNavigate()

  if (loading) return null
  if (!user) {
    return (
      <Link to="/login" className={className}>
        Masuk
      </Link>
    )
  }

  async function keluar() {
    try {
      await logout()
    } finally {
      navigate('/', { replace: true })
    }
  }

  return (
    <span className={`flex flex-wrap items-center gap-4 ${className}`}>
      <Link to="/riwayat">Riwayat</Link>
      {isAdmin && <Link to="/admin">Admin</Link>}
      <span className="text-gray-500">Halo, {profile?.nama || user.email}</span>
      <button type="button" onClick={keluar} className="text-pink-600 underline">
        Keluar
      </button>
    </span>
  )
}
