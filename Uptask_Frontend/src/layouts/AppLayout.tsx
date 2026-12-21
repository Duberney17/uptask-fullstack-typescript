import { Outlet } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import NavMenu from '@/components/NavMenu'

export default function AppLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      <header className="bg-gray-800 py-5">
        <div className="max-w-7xl mx-auto px-5 flex items-center justify-between">
          <h1 className="text-4xl font-black text-white">UpTask</h1>
          <NavMenu />
        </div>
      </header>

      <section className="flex-1 w-full max-w-7xl mx-auto mt-10 p-5">
        <Outlet />
      </section>

      <footer className="py-5">
        <p className="text-center text-sm text-gray-500">
          Todos los derechos reservados {new Date().getFullYear()}
        </p>
      </footer>

      <ToastContainer pauseOnHover={false} pauseOnFocusLoss={false} />
    </div>
  )
}
