import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react'
import { Bars3Icon } from '@heroicons/react/20/solid'
import { Link, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { AUTH_TOKEN_KEY } from '@/lib/axios'
import type { User } from '@/types'

type NavMenuProps = {
  name: User['name']
}

export default function NavMenu({ name }: NavMenuProps) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const logout = () => {
    localStorage.removeItem(AUTH_TOKEN_KEY)
    queryClient.clear()
    navigate('/auth/login')
  }

  return (
    <Popover className="relative">
      <PopoverButton className="inline-flex items-center gap-x-1 text-sm font-semibold leading-6 p-1 rounded-lg bg-purple-400 cursor-pointer focus:outline-none">
        <Bars3Icon className="w-8 h-8 text-white" />
      </PopoverButton>

      <PopoverPanel
        transition
        className="absolute left-1/2 z-10 mt-5 flex w-screen lg:max-w-min -translate-x-1/2 lg:-translate-x-48 transition data-closed:opacity-0 data-closed:translate-y-1 data-enter:duration-200 data-enter:ease-out data-leave:duration-150 data-leave:ease-in"
      >
        {({ close }) => (
          <div className="w-full lg:w-56 shrink rounded-xl bg-white p-4 text-sm font-semibold leading-6 text-gray-900 shadow-lg ring-1 ring-gray-900/5">
            <p className="text-center">Hola: {name}</p>
            <Link
              to="/profile"
              className="block p-2 hover:text-purple-950"
              onClick={() => close()}
            >
              Mi Perfil
            </Link>
            <Link
              to="/"
              className="block p-2 hover:text-purple-950"
              onClick={() => close()}
            >
              Mis Proyectos
            </Link>
            <button
              className="block p-2 hover:text-purple-950 cursor-pointer"
              type="button"
              onClick={() => {
                close()
                logout()
              }}
            >
              Cerrar Sesión
            </button>
          </div>
        )}
      </PopoverPanel>
    </Popover>
  )
}
