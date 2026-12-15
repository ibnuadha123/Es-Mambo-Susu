import { Outlet } from 'react-router-dom'
import Navbar from '../pages/publik/Navbar.jsx'
import Footer from '../pages/publik/Footer.jsx'

export default function PublikLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
