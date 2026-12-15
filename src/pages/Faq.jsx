import { Link } from 'react-router-dom'

// Daftar tanya-jawab. Tambah/ubah cukup di array ini.
const daftarFaq = [
  {
    tanya: 'Apa saja yang dijual Es Mambo Susu?',
    jawab: 'Kami menjual es mambo susu dengan berbagai rasa, serta minuman dan snack. Lihat daftar lengkap beserta harga dan stoknya di halaman Katalog.',
    tautan: { ke: '/katalog', teks: 'Buka Katalog' },
  },
  {
    tanya: 'Bagaimana cara memesan secara online?',
    jawab: 'Daftar atau masuk ke akun, pilih produk di Katalog, masukkan ke keranjang, lalu lakukan checkout dan pilih metode pembayaran.',
    tautan: { ke: '/daftar', teks: 'Daftar akun' },
  },
  {
    tanya: 'Apakah harus punya akun untuk memesan?',
    jawab: 'Ya. Akun dibutuhkan agar pesanan dan riwayat belanja Anda tersimpan. Melihat katalog tetap bisa tanpa akun.',
  },
  {
    tanya: 'Metode pembayaran apa saja yang tersedia?',
    jawab: 'Saat ini tersedia pembayaran tunai dan QRIS. Pembayaran dilakukan saat pesanan diambil di toko.',
  },
  {
    tanya: 'Bagaimana cara mengambil pesanan?',
    jawab: 'Setelah checkout, pesanan akan diproses oleh admin. Jika status pesanan sudah "Siap diambil", silakan datang ke toko untuk mengambil pesanan Anda.',
  },
  {
    tanya: 'Di mana saya bisa melihat status pesanan?',
    jawab: 'Buka halaman Riwayat setelah masuk. Status pesanan: Menunggu, Diproses, Siap diambil, Selesai, atau Dibatalkan.',
    tautan: { ke: '/riwayat', teks: 'Lihat Riwayat' },
  },
  {
    tanya: 'Bagaimana jika stok produk habis?',
    jawab: 'Produk yang stoknya habis tidak bisa dipesan. Jumlah pesanan juga tidak boleh melebihi stok yang tersedia. Silakan cek kembali nanti.',
  },
  {
    tanya: 'Apakah bisa membatalkan pesanan?',
    jawab: 'Hubungi kami secepatnya melalui halaman Kontak. Pesanan yang belum diproses masih bisa dibatalkan oleh admin.',
    tautan: { ke: '/kontak', teks: 'Hubungi kami' },
  },
  {
    tanya: 'Saya ingin menjadi reseller, bagaimana caranya?',
    jawab: 'Informasi dan cara bergabung sebagai reseller ada di halaman Reseller.',
    tautan: { ke: '/reseller', teks: 'Info Reseller' },
  },
  {
    tanya: 'Bagaimana cara memberi testimoni?',
    jawab: 'Masuk ke akun Anda, lalu tulis ulasan di halaman Testimoni. Ulasan akan tampil dengan nama Anda.',
    tautan: { ke: '/testimoni', teks: 'Tulis Testimoni' },
  },
]

export default function Faq() {
  return (
    <section className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-bold">Pertanyaan yang Sering Diajukan</h1>
      <p className="mt-2 text-sm text-gray-600">
        Tidak menemukan jawaban? Hubungi kami lewat halaman{' '}
        <Link to="/kontak" className="text-pink-600 underline">
          Kontak
        </Link>
        .
      </p>

      <div className="mt-6 space-y-3">
        {daftarFaq.map((item) => (
          <details key={item.tanya} className="group rounded border bg-white p-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
              {item.tanya}
              <span className="text-pink-600 transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-sm text-gray-700">{item.jawab}</p>
            {item.tautan && (
              <Link to={item.tautan.ke} className="mt-2 inline-block text-sm text-pink-600 underline">
                {item.tautan.teks}
              </Link>
            )}
          </details>
        ))}
      </div>
    </section>
  )
}
