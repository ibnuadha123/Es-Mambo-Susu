import { toko } from './dataToko.js'

export function buatLinkWhatsapp(pesan) {
  const teks = encodeURIComponent(pesan)
  return `https://wa.me/${toko.whatsapp}?text=${teks}`
}

export function buatLinkPeta() {
  const kueri = encodeURIComponent(toko.pencarianPeta)
  return `https://www.google.com/maps/search/?api=1&query=${kueri}`
}

export function buatEmbedPeta() {
  const kueri = encodeURIComponent(toko.pencarianPeta)
  return `https://maps.google.com/maps?q=${kueri}&z=16&output=embed`
}
