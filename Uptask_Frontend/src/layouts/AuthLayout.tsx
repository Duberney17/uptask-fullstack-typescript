import { Link, Outlet } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-gray-800 px-4 py-10 sm:py-16">
      <div className="mx-auto w-full max-w-lg">
        <Link to="/auth/login" className="block text-center text-5xl font-black text-white">
          Up<span className="text-fuchsia-400">Task</span>
        </Link>

        <div className="mt-10">
          <Outlet />
        </div>
      </div>

      <ToastContainer pauseOnHover={false} pauseOnFocusLoss={false} />
    </div>
  )
}
