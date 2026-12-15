// Menerjemahkan error Supabase Auth ke bahasa Indonesia.
export function pesanErrorAuth(err) {
  const pesan = err?.message || ''
  if (pesan.includes('Supabase belum dikonfigurasi')) return pesan
  if (/invalid login credentials/i.test(pesan)) return 'Email atau kata sandi salah.'
  if (/email not confirmed/i.test(pesan)) return 'Email belum dikonfirmasi. Cek kotak masuk email Anda.'
  if (/already registered|already exists/i.test(pesan)) return 'Email sudah terdaftar. Silakan masuk.'
  if (/password.*(at least|characters)/i.test(pesan)) return 'Kata sandi minimal 6 karakter.'
  if (/rate limit|too many/i.test(pesan)) return 'Terlalu banyak percobaan. Coba lagi beberapa saat.'
  if (/failed to fetch|network/i.test(pesan)) return 'Tidak dapat terhubung ke server. Periksa koneksi internet.'
  return pesan || 'Terjadi kesalahan. Coba lagi.'
}
