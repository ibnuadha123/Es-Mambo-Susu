import { useEffect, useState } from 'react'
import { supabase, supabaseSiap } from '../../lib/supabase.js'
import { produk as contoh } from '../../data/contoh.js'
import { sinkron } from './keranjangStore.js'

// Saat halaman dibuka, cocokkan keranjang dengan stok & harga terbaru.
export default function useSinkronKeranjang(ids) {
  const [catatan, setCatatan] = useState([])
  const kunci = ids.join(',')

  useEffect(() => {
    if (!kunci) return
    let batal = false
    async function jalan() {
      let data = contoh
      if (supabaseSiap) {
        const res = await supabase
          .from('produk')
          .select('id_produk,nama,jenis,harga,stok,foto,aktif')
          .in('id_produk', kunci.split(',').map(Number))
        if (res.error) return
        data = res.data
      }
      if (!batal) setCatatan(sinkron(data))
    }
    jalan()
    return () => {
      batal = true
    }
  }, [kunci])

  return catatan
}
