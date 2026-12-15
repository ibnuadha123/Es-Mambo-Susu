import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="mx-auto max-w-5xl p-6 text-center">
      <h1 className="text-2xl font-bold">Halaman tidak ditemukan</h1>
      <Link to="/" className="mt-4 inline-block text-pink-600 underline">Kembali ke beranda</Link>
    </section>
  )
}
