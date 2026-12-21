import { NavLink, Outlet } from 'react-router-dom'

const tabs = [
  { name: 'Mi Perfil', to: '/profile' },
  { name: 'Cambiar Password', to: '/profile/password' },
]

export default function ProfileLayout() {
  return (
    <div className="mx-auto max-w-3xl">
      <nav className="flex gap-2 border-b border-gray-200">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end
            className={({ isActive }) =>
              `-mb-px border-b-2 px-4 py-3 font-bold transition-colors ${
                isActive
                  ? 'border-fuchsia-600 text-fuchsia-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`
            }
          >
            {tab.name}
          </NavLink>
        ))}
      </nav>
      <div className="mt-8">
        <Outlet />
      </div>
    </div>
  )
}
