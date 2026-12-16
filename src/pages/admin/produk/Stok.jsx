import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase.js'
import TabPemasok from './TabPemasok.jsx'
import TabPembelian from './TabPembelian.jsx'
import TabProduksi from './TabProduksi.jsx'

const daftarTab = ['Stok', 'Pemasok', 'Pembelian', 'Produksi']

function TabStok() {
  const [daftar, setDaftar] = useState([])
  const [memuat, setMemuat] = useState(true)
  const [error, setError] = useState('')

  async function muat() {
    setMemuat(true)
    setError('')
    const { data, error } = await supabase.from('produk').select('id_produk, nama, jenis, stok, aktif').order('nama')
    if (error) setError(error.message)
    else setDaftar(data)
    setMemuat(false)
  }

  useEffect(() => {
    muat()
  }, [])

  if (memuat) return <p className="mt-4 text-sm text-gray-500">Memuat...</p>
  if (error) return <p className="mt-4 text-sm text-red-600">{error}</p>

  return (
    <div className="mt-4 overflow-x-auto rounded border bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-2">Nama</th>
            <th className="p-2">Jenis</th>
            <th className="p-2">Stok</th>
            <th className="p-2">Keterangan</th>
          </tr>
        </thead>
        <tbody>
          {daftar.map((p) => (
            <tr key={p.id_produk} className="border-t">
              <td className="p-2">{p.nama}</td>
              <td className="p-2">{p.jenis}</td>
              <td className={`p-2 ${p.stok === 0 ? 'font-bold text-red-600' : ''}`}>{p.stok}</td>
              <td className="p-2">
                {p.stok === 0 ? 'Habis' : 'Tersedia'}
                {!p.aktif && ' (nonaktif)'}
              </td>
            </tr>
          ))}
          {daftar.length === 0 && (
            <tr>
              <td colSpan="4" className="p-4 text-center text-gray-500">
                Belum ada produk.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

export default function Stok() {
  const [tab, setTab] = useState('Stok')

  return (
    <section className="mx-auto max-w-5xl p-6">
      <h1 className="text-2xl font-bold">Stok</h1>

      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        {daftarTab.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded border px-3 py-1 ${tab === t ? 'bg-gray-900 text-white' : 'bg-white'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Stok' && <TabStok />}
      {tab === 'Pemasok' && <TabPemasok />}
      {tab === 'Pembelian' && <TabPembelian />}
      {tab === 'Produksi' && <TabProduksi />}
    </section>
  )
}