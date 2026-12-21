import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { PlusIcon, FolderOpenIcon } from '@heroicons/react/20/solid'
import { getProjects } from '@/api/ProjectAPI'
import ProjectCard from '@/components/projects/ProjectCard'

export default function DashboardView() {
  const { data, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: getProjects,
  })

  if (isLoading) {
    return <p className="py-20 text-center text-gray-500">Cargando proyectos...</p>
  }

  return (
    <>
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-5xl font-black text-gray-800">Mis Proyectos</h1>
          <p className="mt-3 text-xl font-light text-gray-500">
            Maneja y administra tus proyectos
          </p>
        </div>

        <Link
          to="/projects/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-purple-500 px-6 py-3 font-bold text-white shadow-sm transition-colors hover:bg-purple-600"
        >
          <PlusIcon className="h-5 w-5" />
          Nuevo Proyecto
        </Link>
      </div>

      {data && data.length > 0 ? (
        <ul role="list" className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((project) => (
            <ProjectCard key={project._id} project={project} />
          ))}
        </ul>
      ) : (
        <div className="mt-10 flex flex-col items-center rounded-2xl bg-white px-6 py-20 text-center shadow-sm ring-1 ring-gray-200">
          <FolderOpenIcon className="h-12 w-12 text-gray-300" />
          <p className="mt-4 text-lg text-gray-600">No hay proyectos aún</p>
          <Link
            to="/projects/create"
            className="mt-2 font-bold text-purple-600 hover:text-purple-700"
          >
            Crea tu primer proyecto
          </Link>
        </div>
      )}
    </>
  )
}
