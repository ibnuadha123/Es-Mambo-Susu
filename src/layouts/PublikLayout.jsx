import { Outlet } from 'react-router-dom'
import Navbar from '../pages/publik/Navbar.jsx'
import Footer from '../pages/publik/Footer.jsx'

export default function PublikLayout() {
  return (
    <div className="flex min-h-screen flex-col tema-publik bg-krim text-cokelat">
      <Navbar />
      <main id="konten" className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}