export const toko = {
  nama: 'Es Mambo Susu',
  slogan: 'Segar, manis, dan bikin balik lagi',
  alamat: 'Jl. Amaliun, Gg. Johar No. 20A, Kota Matsum IV, Kec. Medan Area, Kota Medan, Sumatera Utara',
  pencarianPeta: 'Jl. Amaliun, Gg. Johar No. 20A, Kota Matsum IV, Medan Area, Kota Medan, Sumatera Utara',
  jamBuka: [
    { hari: 'Senin - Sabtu', jam: '09.00 - 12.00' },
    { hari: 'Minggu', jam: 'Tutup' }
  ],
  telepon: '081260975921',
  whatsapp: '6281260975921',
}

export const menuUtama = [
  { label: 'Beranda', to: '/', end: true },
  { label: 'Katalog', to: '/katalog' },
  { label: 'Galeri', to: '/galeri' },
  { label: 'Lokasi', to: '/lokasi' },
  { label: 'Kontak', to: '/kontak' },
  { label: 'Reseller', to: '/reseller' },
  { label: 'Testimoni', to: '/testimoni' },
  { label: 'FAQ', to: '/faq' }
]

export const promo = [
  {
    id: 'promo-1',
    label: 'HARGA SPESIAL',
    judul: 'Es Mambo Cuma Rp 1.000',
    teks: 'Terbuat dari susu asli dan tanpa pemanis buatan. Murah, segar, dan cocok untuk semua umur.',
    warna: 'from-stroberi-600 to-stroberi-400',
    aksi: 'Kunjungi Toko',
    tautan: '/lokasi'
  },
  {
    id: 'promo-2',
    label: 'BANYAK PILIHAN RASA',
    judul: 'Dari Matcha sampai Gula Aren',
    teks: 'Ada Red Velvet, Taro, Tiramisu, Kopi, Mangga, dan masih banyak lagi rasa favoritmu.',
    warna: 'from-langit-700 to-langit-500',
    aksi: 'Lihat Galeri',
    tautan: '/galeri'
  },
  {
    id: 'promo-3',
    label: 'UNTUK RESELLER',
    judul: 'Jualan Es Mambo Susu',
    teks: 'Mau usaha tanpa ribet? Bayar DP dulu atau lunas saat pesanan diambil.',
    warna: 'from-stroberi-700 to-stroberi-500',
    aksi: 'Info Reseller',
    tautan: '/reseller'
  }
]

export const rasa = [
  'Matcha',
  'Red Velvet',
  'Bubble Gum',
  'Taro',
  'Tiramisu',
  'Kacang Hijau',
  'Mangga',
  'Keju',
  'Rainbow',
  'Kopi',
  'Gula Aren'
]

export const jenisProduk = [
  { id: 'es', label: 'Es Mambo Susu' },
  { id: 'minuman', label: 'Minuman' },
  { id: 'snack', label: 'Snack' }

]
export const kategoriFoto = [
  { id: 'produk', label: 'Produk' },
  { id: 'toko', label: 'Suasana Toko' }
]

export const foto = [
  { id: 1, kategori: 'produk', judul: 'Es mambo susu original', jenis: 'es', src: '/images/produk-1.svg' },
  { id: 2, kategori: 'toko', judul: 'Tampak depan toko', src: '/images/toko-depan.jpg', posisi: 'center 47%' },
  { id: 3, kategori: 'produk', judul: 'Es mambo susu stroberi', jenis: 'es', src: '/images/produk-2.svg' },
  { id: 4, kategori: 'produk', judul: 'Minuman segar dingin', jenis: 'minuman', src: '/images/produk-3.svg' },
  { id: 5, kategori: 'toko', judul: 'Area pemesanan', src: '/images/toko-2.svg' },
  { id: 6, kategori: 'produk', judul: 'Snack pendamping', jenis: 'snack', src: '/images/produk-4.svg' }
]

export const sorotan = [
  { judul: 'Es Mambo', teks: 'Terbuat dari susu asli tanpa pemanis buatan, hanya Rp 1.000 per es.' },
  { judul: 'Minuman', teks: 'Minuman dingin segar untuk menemani harimu.' },
  { judul: 'Snack', teks: 'Camilan ringan yang cocok dimakan bareng es favoritmu.' }
]

export const langkahReseller = [
  { judul: 'Hubungi penjual', teks: 'Klik tombol Jadi Reseller untuk langsung chat lewat WhatsApp.' },
  { judul: 'Tentukan pesanan', teks: 'Sampaikan produk dan jumlah yang ingin kamu jual kembali.' },
  { judul: 'Pilih cara bayar', teks: 'Bayar DP dulu, atau bayar lunas saat pesanan diambil.' },
  { judul: 'Ambil pesanan', teks: 'Datang ke toko sesuai jadwal yang disepakati dan mulai berjualan.' }
]
