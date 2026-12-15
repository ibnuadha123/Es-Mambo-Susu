import { useSyncExternalStore } from 'react'

// Keranjang disimpan di localStorage. Harga di sini HANYA untuk tampilan;
// saat checkout hanya id_produk dan jumlah yang dikirim (harga diambil server).
const KUNCI = 'keranjang-es-mambo'
const pendengar = new Set()

function baca() {
  try {
    const data = JSON.parse(localStorage.getItem(KUNCI))
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

let items = baca()

function simpan(baru) {
  items = baru
  try {
    localStorage.setItem(KUNCI, JSON.stringify(baru))
  } catch {
    /* penyimpanan penuh/dinonaktifkan: keranjang tetap jalan di memori */
  }
  pendengar.forEach((f) => f())
}

export function useKeranjang() {
  return useSyncExternalStore(
    (l) => {
      pendengar.add(l)
      return () => {
        pendengar.delete(l)
      }
    },
    () => items,
  )
}

export const jumlahDi = (daftar, id) => daftar.find((i) => i.id_produk === id)?.jumlah ?? 0
export const totalItem = (daftar) => daftar.reduce((n, i) => n + i.jumlah, 0)
export const totalHarga = (daftar) => daftar.reduce((n, i) => n + i.jumlah * i.harga, 0)

export function tambah(p, n = 1) {
  if (p.stok <= 0) return
  const ada = items.find((i) => i.id_produk === p.id_produk)
  const jumlah = Math.min((ada?.jumlah ?? 0) + n, p.stok)
  const baru = { id_produk: p.id_produk, nama: p.nama, jenis: p.jenis, harga: p.harga, stok: p.stok, foto: p.foto, jumlah }
  simpan(ada ? items.map((i) => (i.id_produk === p.id_produk ? baru : i)) : [...items, baru])
}

export function ubahJumlah(id, n) {
  simpan(
    items
      .map((i) => (i.id_produk === id ? { ...i, jumlah: Math.min(Math.max(Math.floor(n) || 0, 0), i.stok) } : i))
      .filter((i) => i.jumlah > 0),
  )
}

export const hapus = (id) => simpan(items.filter((i) => i.id_produk !== id))
export const kosongkan = () => simpan([])

// Samakan keranjang dengan data produk terbaru (harga, stok, masih dijual).
// Mengembalikan daftar nama produk yang disesuaikan/dihapus supaya bisa diberi tahu ke pelanggan.
export function sinkron(produkTerbaru) {
  const peta = new Map(produkTerbaru.map((p) => [p.id_produk, p]))
  const catatan = []
  const baru = []
  for (const i of items) {
    const p = peta.get(i.id_produk)
    if (!p || !p.aktif || p.stok <= 0) {
      catatan.push(`${i.nama} sudah tidak tersedia dan dihapus dari keranjang`)
      continue
    }
    const jumlah = Math.min(i.jumlah, p.stok)
    if (jumlah < i.jumlah) catatan.push(`Jumlah ${i.nama} disesuaikan menjadi ${jumlah} (stok tersisa ${p.stok})`)
    baru.push({ ...i, nama: p.nama, harga: p.harga, stok: p.stok, foto: p.foto, jumlah })
  }
  if (JSON.stringify(baru) !== JSON.stringify(items)) simpan(baru)
  return catatan
}
