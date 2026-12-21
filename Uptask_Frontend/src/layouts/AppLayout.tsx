import { Navigate, Outlet } from 'react-router-dom'
import NavMenu from '@/components/NavMenu'
import { useAuth } from '@/hooks/useAuth'

export default function AppLayout() {
  const { data, isLoading, isError } = useAuth()

  if (isLoading) {
    return <p className="py-20 text-center text-gray-500">Cargando...</p>
  }

  if (isError || !data) {
    return <Navigate to="/auth/login" replace />
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      <header className="bg-gray-800 py-5">
        <div className="max-w-7xl mx-auto px-5 flex items-center justify-between">
          <h1 className="text-4xl font-black text-white">UpTask</h1>
          <NavMenu name={data.name} />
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
    </div>
  )
}
