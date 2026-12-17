import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { supabase, supabaseSiap } from '../lib/supabase.js'

const SAPAAN = {
  peran: 'bot',
  teks: 'Halo! Saya asisten Es Mambo Susu. Tanyakan soal produk, harga, stok, atau cara memesan.',
}

// Tombol chat melayang di halaman publik. Jawaban dari Edge Function `chatbot` (Gemini).
export default function Chatbot() {
  const [buka, setBuka] = useState(false)
  const [pesan, setPesan] = useState([SAPAAN])
  const [input, setInput] = useState('')
  const [memuat, setMemuat] = useState(false)
  const bawahRef = useRef(null)
  const { pathname } = useLocation()

  useEffect(() => {
    bawahRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [pesan, memuat, buka])

  if (!supabaseSiap) return null

  async function kirim(e) {
    e.preventDefault()
    const teks = input.trim()
    if (!teks || memuat) return
    const baru = [...pesan, { peran: 'user', teks }]
    setPesan(baru)
    setInput('')
    setMemuat(true)

    let balasan
    try {
      // Sapaan pembuka tidak ikut dikirim.
      const { data, error } = await supabase.functions.invoke('chatbot', { body: { pesan: baru.slice(1) } })
      if (error) {
        const isi = await error.context?.json?.().catch(() => null)
        throw new Error(isi?.error || 'Chatbot tidak dapat dihubungi.')
      }
      balasan = { peran: 'bot', teks: data.balasan }
    } catch (err) {
      balasan = { peran: 'bot', teks: err.message, gagal: true }
    }
    setPesan((p) => [...p, balasan])
    setMemuat(false)
  }

  // Di Katalog ada tombol keranjang melayang di bawah, jadi tombol chat dinaikkan.
  const posisi = pathname === '/katalog' ? 'bottom-20' : 'bottom-4'

  return (
    <div className={`fixed right-4 z-40 ${posisi} flex flex-col items-end gap-2`}>
      {buka && (
        <div className="flex h-[28rem] max-h-[70vh] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border bg-susu shadow-xl">
          <div className="flex items-center justify-between bg-stroberi-600 px-4 py-3 text-white">
            <span className="font-semibold">Tanya Es Mambo</span>
            <button onClick={() => setBuka(false)} aria-label="Tutup chat" className="text-xl leading-none">
              ×
            </button>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto p-3 text-sm">
            {pesan.map((p, i) => (
              <p
                key={i}
                className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3 py-2 ${
                  p.peran === 'user'
                    ? 'ml-auto bg-stroberi-500 text-white'
                    : p.gagal
                      ? 'bg-red-50 text-red-700'
                      : 'bg-stroberi-50 text-cokelat'
                }`}
              >
                {p.teks}
              </p>
            ))}
            {memuat && <p className="text-cokelat-lembut">Mengetik...</p>}
            <div ref={bawahRef} />
          </div>

          <form onSubmit={kirim} className="flex gap-2 border-t p-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={500}
              placeholder="Tulis pertanyaan..."
              aria-label="Pertanyaan"
              className="min-w-0 flex-1 rounded-full border px-3 py-2 text-sm"
            />
            <button
              disabled={memuat || !input.trim()}
              className="rounded-full bg-stroberi-600 px-4 text-sm font-medium text-white disabled:opacity-50"
            >
              Kirim
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setBuka((b) => !b)}
        aria-label={buka ? 'Tutup chat' : 'Buka chat'}
        className="rounded-full bg-stroberi-600 px-4 py-3 font-medium text-white shadow-lg hover:bg-stroberi-700"
      >
        {buka ? 'Tutup' : '💬 Tanya'}
      </button>
    </div>
  )
}
