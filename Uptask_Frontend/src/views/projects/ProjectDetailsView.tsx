import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeftIcon, PlusIcon, UserIcon, UsersIcon } from '@heroicons/react/20/solid'
import { getProjectById } from '@/api/ProjectAPI'
import AddTaskModal from '@/components/tasks/AddTaskModal'
import EditTaskModal from '@/components/tasks/EditTaskModal'
import TaskDetailsModal from '@/components/tasks/TaskDetailsModal'
import TaskList from '@/components/tasks/TaskList'
import { useAuth } from '@/hooks/useAuth'
import { isManager } from '@/utils'

export default function ProjectDetailsView() {
  const { projectId } = useParams()

  const [, setSearchParams] = useSearchParams()
  const { data: user } = useAuth()

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => getProjectById(projectId!),
    enabled: !!projectId,
    retry: false,
  })

  if (isLoading) {
    return <p className="py-20 text-center text-gray-500">Cargando proyecto...</p>
  }

  if (isError) {
    return (
      <div className="max-w-3xl mx-auto py-20 text-center">
        <p className="text-xl text-red-600 font-bold">{error.message}</p>
        <Link to="/" className="mt-4 inline-block font-bold text-purple-600 hover:text-purple-700">
          Volver a Proyectos
        </Link>
      </div>
    )
  }

  if (!data) return null

  const canEdit = !!user && isManager(data.manager, user._id)

  return (
    <>
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-sm font-bold text-gray-500 hover:text-purple-700"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        Volver a Proyectos
      </Link>

      <div className="mt-4 sm:mt-6 rounded-2xl bg-white p-5 sm:p-8 shadow-sm ring-1 ring-gray-200">
        <div className="flex items-start gap-4 sm:gap-5">
          <div className="flex h-12 w-12 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-purple-100 text-2xl sm:text-3xl font-black text-purple-700">
            {data.projectName.charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="wrap-break-word text-2xl sm:text-4xl font-black text-gray-800">
              {data.projectName}
            </h1>
            <p className="mt-1 sm:mt-2 flex items-center gap-1 text-sm sm:text-base text-gray-500">
              <UserIcon className="h-4 w-4 shrink-0" />
              <span className="truncate">{data.clientName}</span>
            </p>
          </div>
        </div>

        <p className="mt-4 sm:mt-6 wrap-break-word text-base sm:text-lg leading-7 sm:leading-8 text-gray-600">
          {data.description}
        </p>
      </div>

      <div className="mt-8 sm:mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl sm:text-3xl font-black text-gray-800">Tareas</h2>

        {canEdit && (
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              to={`/projects/${data._id}/team`}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 font-bold text-purple-600 shadow-sm ring-1 ring-purple-200 transition-colors hover:bg-purple-50"
            >
              <UsersIcon className="h-5 w-5" />
              Colaboradores
            </Link>
            <button
              type="button"
              onClick={() => setSearchParams({ newTask: 'true' })}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-purple-500 px-6 py-3 font-bold text-white shadow-sm transition-colors hover:bg-purple-600 cursor-pointer"
            >
              <PlusIcon className="h-5 w-5" />
              Agregar Tarea
            </button>
          </div>
        )}
      </div>

      <TaskList tasks={data.tasks} canEdit={canEdit} />

      <AddTaskModal />
      <EditTaskModal />
      <TaskDetailsModal />
    </>
  )
}
