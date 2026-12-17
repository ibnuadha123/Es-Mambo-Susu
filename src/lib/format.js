export const rupiah = (angka) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(angka ?? 0)

// Ubah error database yang umum menjadi pesan yang mudah dipahami.
export const pesanError = (error) => {
  const teks = error?.message ?? String(error)
  if (teks.includes('produk_stok_check')) return 'Stok produk tidak cukup untuk menyelesaikan pesanan ini. Tambah stok dulu.'
  return teks
}

export const tanggal = (nilai) =>
  nilai ? new Date(nilai).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-'
