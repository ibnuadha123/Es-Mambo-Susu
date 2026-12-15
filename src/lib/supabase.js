import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabaseSiap = Boolean(url && anonKey)

const PESAN_ERROR =
  'Supabase belum dikonfigurasi: VITE_SUPABASE_URL dan/atau VITE_SUPABASE_ANON_KEY kosong. ' +
  'Salin .env.example menjadi .env.local, isi nilainya, lalu jalankan ulang `npm run dev`.'

if (!supabaseSiap) console.error(PESAN_ERROR)

// Bila env kosong, halaman tetap bisa dibuka (pakai data contoh),
// tetapi setiap pemakaian `supabase` langsung melempar error yang jelas.
export const supabase = supabaseSiap
  ? createClient(url, anonKey)
  : new Proxy(
      {},
      {
        get() {
          throw new Error(PESAN_ERROR)
        },
      },
    )
