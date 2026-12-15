# Es Mambo Susu

React + Vite + Tailwind + React Router + Supabase.

## Mulai
```
npm install
cp .env.example .env.local   # isi URL dan anon key Supabase (tanya Ibnu)
npm run dev
```
Tanpa `.env.local` halaman tetap jalan pakai `src/data/contoh.js`, tapi pemakaian `supabase` akan error.

## Pembagian folder
- Dinda: `src/pages/publik/` (Navbar, Footer, Beranda, Galeri, Lokasi, Kontak, Reseller)
- Ezer: `src/pages/pelanggan/` (Katalog, Keranjang, Checkout, Riwayat, Testimoni)
- Udin: `src/pages/admin/produk/` (Produk, Stok)
- Naufal: `src/pages/admin/penjualan/` (Pesanan, PenjualanLangsung, Pembayaran, Laporan)
- Ibnu: kerangka, database, login, FAQ

Rute ada di `src/App.jsx`. Data dummy (`src/data/contoh.js`) memakai nama kolom yang sama dengan database.
Format uang/tanggal: `src/lib/format.js` (`rupiah`, `tanggal`).

## Aturan
- Kerjakan hanya di folder sendiri. Kalau perlu ubah `App.jsx`/layout, kabari grup.
- `git pull` sebelum mulai dan sebelum push. Jangan commit `.env.local`. Jangan force push.
- Pastikan `npm run build` sukses sebelum push.
