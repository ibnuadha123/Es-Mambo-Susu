import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { pesanErrorAuth } from './pesanError.js'

export default function Login() {
  const { user, isAdmin, loading, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [proses, setProses] = useState(false)

  // Setelah login (atau bila sudah login), arahkan ke halaman asal / dashboard.
  useEffect(() => {
    if (loading || !user) return
    navigate(location.state?.dari || (isAdmin ? '/admin' : '/'), { replace: true })
  }, [user, isAdmin, loading, navigate, location.state])

  async function kirim(e) {
    e.preventDefault()
    setError('')
    setProses(true)
    try {
      await login(email.trim(), password)
    } catch (err) {
      setError(pesanErrorAuth(err))
    } finally {
      setProses(false)
    }
  }

  return (
    <section className="mx-auto max-w-sm p-6">
      <h1 className="text-2xl font-bold">Masuk</h1>
      <form onSubmit={kirim} className="mt-6 space-y-4">
        <label className="block text-sm">
          Email
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded border px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          Kata sandi
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded border px-3 py-2"
          />
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={proses}
          className="w-full rounded bg-pink-600 py-2 font-semibold text-white disabled:opacity-60"
        >
          {proses ? 'Memproses...' : 'Masuk'}
        </button>
      </form>
      <p className="mt-4 text-center text-sm">
        Belum punya akun?{' '}
        <Link to="/daftar" className="text-pink-600 underline">
          Daftar
        </Link>
      </p>
    </section>
  )
}
