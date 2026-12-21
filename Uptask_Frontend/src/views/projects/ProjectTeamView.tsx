import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { ArrowLeftIcon, TrashIcon, UserPlusIcon } from '@heroicons/react/20/solid'
import AddMemberModal from '@/components/team/AddMemberModal'
import { getProjectTeam, removeUserFromProject } from '@/api/TeamAPI'

export default function ProjectTeamView() {
  const { projectId } = useParams()
  const [, setSearchParams] = useSearchParams()
  const queryClient = useQueryClient()

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['projectTeam', projectId],
    queryFn: () => getProjectTeam(projectId!),
    enabled: !!projectId,
    retry: false,
  })

  const mutation = useMutation({
    mutationFn: removeUserFromProject,
    onError: (error) => {
      toast.error(error.message)
    },
    onSuccess: (message) => {
      queryClient.invalidateQueries({ queryKey: ['projectTeam', projectId] })
      toast.success(message)
    },
  })

  if (isLoading) {
    return <p className="py-20 text-center text-gray-500">Cargando colaboradores...</p>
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

  return (
    <>
      <Link
        to={`/projects/${projectId}`}
        className="inline-flex items-center gap-2 font-bold text-purple-600 hover:text-purple-700"
      >
        <ArrowLeftIcon className="h-5 w-5" />
        Volver al Proyecto
      </Link>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black text-gray-800">Colaboradores</h1>
          <p className="mt-2 text-lg text-gray-500">
            Administra el equipo de trabajo de este proyecto
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSearchParams({ addMember: 'true' })}
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-purple-500 px-6 py-3 font-bold text-white shadow-sm transition-colors hover:bg-purple-600 cursor-pointer"
        >
          <UserPlusIcon className="h-5 w-5" />
          Agregar Colaborador
        </button>
      </div>

      {data && data.length > 0 ? (
        <ul className="mt-8 divide-y divide-gray-100 rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
          {data.map((member) => (
            <li
              key={member._id}
              className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-purple-100 text-lg font-black text-purple-700">
                  {member.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-bold text-gray-800">{member.name}</p>
                  <p className="truncate text-sm text-gray-500">{member.email}</p>
                </div>
              </div>

              <button
                type="button"
                disabled={mutation.isPending}
                onClick={() => mutation.mutate({ projectId: projectId!, userId: member._id })}
                className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-bold text-red-500 ring-1 ring-red-200 transition-colors hover:bg-red-50 cursor-pointer disabled:opacity-60"
              >
                <TrashIcon className="h-4 w-4" />
                Quitar del Proyecto
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 rounded-2xl border-2 border-dashed border-gray-300 py-12 text-center text-gray-500">
          Aún no hay colaboradores en este proyecto
        </p>
      )}

      <AddMemberModal />
    </>
  )
}
