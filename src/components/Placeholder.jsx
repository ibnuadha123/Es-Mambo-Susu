// Penanda halaman yang belum dikerjakan. Hapus pemakaiannya saat halaman diisi.
export default function Placeholder({ judul, pemilik, children }) {
  return (
    <section className="mx-auto max-w-5xl p-6">
      <h1 className="text-2xl font-bold">{judul}</h1>
      <p className="mt-2 text-sm text-gray-500">Belum dikerjakan. Bagian: {pemilik}</p>
      {children}
    </section>
  )
}
