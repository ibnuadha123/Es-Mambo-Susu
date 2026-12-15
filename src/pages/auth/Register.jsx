import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { pesanErrorAuth } from './pesanError.js'

export default function Register() {
  const { user, loading, daftar } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ nama: '', no_hp: '', email: '', password: '', ulang: '' })
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [proses, setProses] = useState(false)

  useEffect(() => {
    if (!loading && user) navigate('/', { replace: true })
  }, [user, loading, navigate])

  const ubah = (kolom) => (e) => setForm({ ...form, [kolom]: e.target.value })

  async function kirim(e) {
    e.preventDefault()
    setError('')
    setInfo('')
    if (form.password.length < 6) return setError('Kata sandi minimal 6 karakter.')
    if (form.password !== form.ulang) return setError('Konfirmasi kata sandi tidak sama.')
    setProses(true)
    try {
      const langsungMasuk = await daftar({
        email: form.email.trim(),
        password: form.password,
        nama: form.nama.trim(),
        no_hp: form.no_hp.trim(),
      })
      if (!langsungMasuk) {
        setInfo('Pendaftaran berhasil. Cek email Anda untuk konfirmasi, lalu masuk.')
        setForm({ nama: '', no_hp: '', email: '', password: '', ulang: '' })
      }
    } catch (err) {
      setError(pesanErrorAuth(err))
    } finally {
      setProses(false)
    }
  }

  const kolom = [
    ['nama', 'Nama lengkap', 'text', 'name'],
    ['no_hp', 'No. HP / WhatsApp', 'tel', 'tel'],
    ['email', 'Email', 'email', 'email'],
    ['password', 'Kata sandi (min. 6 karakter)', 'password', 'new-password'],
    ['ulang', 'Ulangi kata sandi', 'password', 'new-password'],
  ]

  return (
    <section className="mx-auto max-w-sm p-6">
      <h1 className="text-2xl font-bold">Daftar</h1>
      <form onSubmit={kirim} className="mt-6 space-y-4">
        {kolom.map(([nama, label, tipe, auto]) => (
          <label key={nama} className="block text-sm">
            {label}
            <input
              type={tipe}
              required
              autoComplete={auto}
              value={form[nama]}
              onChange={ubah(nama)}
              className="mt-1 w-full rounded border px-3 py-2"
            />
          </label>
        ))}
        {error && <p className="text-sm text-red-600">{error}</p>}
        {info && <p className="text-sm text-green-700">{info}</p>}
        <button
          type="submit"
          disabled={proses}
          className="w-full rounded bg-pink-600 py-2 font-semibold text-white disabled:opacity-60"
        >
          {proses ? 'Memproses...' : 'Daftar'}
        </button>
      </form>
      <p className="mt-4 text-center text-sm">
        Sudah punya akun?{' '}
        <Link to="/login" className="text-pink-600 underline">
          Masuk
        </Link>
      </p>
    </section>
  )
}
