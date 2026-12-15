// Data dummy. Nama kolom SAMA dengan database (supabase/schema.sql),
// jadi nanti tinggal diganti hasil query Supabase tanpa ubah komponen.
// Nilai yang diizinkan:
//   produk.jenis      : 'snack' | 'minuman' | 'es'
//   pesanan.jenis     : 'online' | 'langsung'
//   pesanan.status    : 'menunggu' | 'diproses' | 'siap_diambil' | 'selesai' | 'dibatalkan'
//   pembayaran.metode : 'tunai' | 'qris'
//   pembayaran.status : 'belum_bayar' | 'lunas'

const gambar = (teks) => `https://placehold.co/400x300?text=${encodeURIComponent(teks)}`

export const produk = [
  { id_produk: 1, nama: 'Es Mambo Coklat', jenis: 'es', harga: 2000, stok: 50, foto: gambar('Es Coklat'), aktif: true },
  { id_produk: 2, nama: 'Es Mambo Stroberi', jenis: 'es', harga: 2000, stok: 40, foto: gambar('Es Stroberi'), aktif: true },
  { id_produk: 3, nama: 'Es Mambo Kacang Hijau', jenis: 'es', harga: 2500, stok: 30, foto: gambar('Es Kacang Hijau'), aktif: true },
  { id_produk: 4, nama: 'Susu Kedelai Botol', jenis: 'minuman', harga: 5000, stok: 20, foto: gambar('Susu Kedelai'), aktif: true },
  { id_produk: 5, nama: 'Keripik Singkong', jenis: 'snack', harga: 7000, stok: 15, foto: gambar('Keripik'), aktif: true },
  { id_produk: 6, nama: 'Es Mambo Durian', jenis: 'es', harga: 3000, stok: 0, foto: gambar('Es Durian'), aktif: false },
]

// id_pengguna = uuid dari auth.users (null untuk penjualan langsung)
const UUID_PELANGGAN = '00000000-0000-0000-0000-000000000001'

export const profiles = [
  { id: UUID_PELANGGAN, nama: 'Budi Pelanggan', no_hp: '081234567890', peran: 'pelanggan' },
]

export const pesanan = [
  { id_pesanan: 1, id_pengguna: UUID_PELANGGAN, jenis: 'online', tanggal: '2026-12-10T09:15:00', status: 'selesai' },
  { id_pesanan: 2, id_pengguna: UUID_PELANGGAN, jenis: 'online', tanggal: '2026-12-14T13:40:00', status: 'menunggu' },
  { id_pesanan: 3, id_pengguna: null, jenis: 'langsung', tanggal: '2026-12-14T16:05:00', status: 'selesai' },
]

export const detail_pesanan = [
  { id_pesanan: 1, id_produk: 1, jumlah: 5, harga_satuan: 2000 },
  { id_pesanan: 1, id_produk: 4, jumlah: 1, harga_satuan: 5000 },
  { id_pesanan: 2, id_produk: 2, jumlah: 10, harga_satuan: 2000 },
  { id_pesanan: 3, id_produk: 3, jumlah: 4, harga_satuan: 2500 },
]

export const pembayaran = [
  { id_pembayaran: 1, id_pesanan: 1, metode: 'qris', jumlah: 15000, status: 'lunas', waktu_bayar: '2026-12-10T09:20:00' },
  { id_pembayaran: 2, id_pesanan: 2, metode: 'tunai', jumlah: 20000, status: 'belum_bayar', waktu_bayar: null },
  { id_pembayaran: 3, id_pesanan: 3, metode: 'tunai', jumlah: 10000, status: 'lunas', waktu_bayar: '2026-12-14T16:05:00' },
]

// Bentuk sama dengan view testimoni publik: hanya nama, ulasan, tanggal
export const testimoni = [
  { nama: 'Budi Pelanggan', ulasan: 'Es mambonya manis pas, anak-anak suka!', tanggal: '2026-12-11' },
  { nama: 'Sari', ulasan: 'Harga murah, pesan online gampang.', tanggal: '2026-12-12' },
]
