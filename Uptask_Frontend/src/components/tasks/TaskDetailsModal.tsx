import type { ChangeEvent } from 'react'
import { Navigate, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import { getTaskById, updateStatus } from '@/api/TaskAPI'
import NotesPanel from '@/components/notes/NotesPanel'
import { formatDate, statusTranslations } from '@/utils'
import type { Task } from '@/types'

export default function TaskDetailsModal() {
  const { projectId } = useParams()
  const location = useLocation()

  const [searchParams, setSearchParams] = useSearchParams()
  const taskId = searchParams.get('viewTask')
  const show = !!taskId

  const { data, isError, error } = useQuery({
    queryKey: ['task', taskId],
    queryFn: () => getTaskById({ projectId: projectId!, taskId: taskId! }),
    enabled: !!projectId && !!taskId,
    retry: false,
  })

  const closeModal = () => {
    setSearchParams({}, { replace: true })
  }

  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: updateStatus,
    onError: (error) => {
      toast.error(error.message)
    },
    onSuccess: ({ message }) => {
      queryClient.invalidateQueries({ queryKey: ['project', projectId] })
      queryClient.invalidateQueries({ queryKey: ['task', taskId] })
      toast.success(message)
    },
  })

  const handleChangeStatus = (e: ChangeEvent<HTMLSelectElement>) => {
    const status = e.target.value as Task['status']
    mutation.mutate({ projectId: projectId!, taskId: taskId!, status })
  }

  if (isError) {
    toast.error(error.message, { toastId: 'task-error' })
    return <Navigate to={location.pathname} replace />
  }

  return (
    <Dialog open={show} onClose={closeModal} className="relative z-50">
      <DialogBackdrop
        transition
        className="fixed inset-0 bg-black/60 transition duration-300 ease-out data-closed:opacity-0"
      />

      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4">
          <DialogPanel
            transition
            className="w-full max-w-2xl rounded-2xl bg-white p-6 sm:p-10 shadow-xl transition duration-300 ease-out data-closed:scale-95 data-closed:opacity-0"
          >
            {!data ? (
              <p className="py-10 text-center text-gray-500">Cargando tarea...</p>
            ) : (
              <>
                <div className="flex flex-col gap-1 text-sm text-gray-400">
                  <p>Agregada el: {formatDate(data.createdAt)}</p>
                  <p>Última actualización: {formatDate(data.updatedAt)}</p>
                </div>

                <DialogTitle
                  as="h3"
                  className="mt-5 wrap-break-word text-3xl sm:text-4xl font-black text-gray-800"
                >
                  {data.name}
                </DialogTitle>

                <p className="mt-4 wrap-break-word text-lg text-gray-600">{data.description}</p>

                <div className="mt-8 flex flex-col gap-2">
                  <label htmlFor="status" className="text-sm font-bold uppercase text-gray-500">
                    Estado actual
                  </label>
                  <select
                    id="status"
                    value={data.status}
                    onChange={handleChangeStatus}
                    disabled={mutation.isPending}
                    className="w-full rounded-lg border border-gray-300 bg-white p-3 cursor-pointer disabled:opacity-50"
                  >
                    {Object.entries(statusTranslations).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                {data.completedBy.length > 0 && (
                  <div className="mt-8">
                    <p className="text-sm font-bold uppercase text-gray-500">Historial de cambios</p>
                    <ul className="mt-3 space-y-2">
                      {data.completedBy.map((activity) => (
                        <li
                          key={activity._id}
                          className="rounded-lg bg-gray-50 px-4 py-2 text-sm text-gray-700"
                        >
                          <span className="font-bold">{statusTranslations[activity.status]}</span>{' '}
                          por: {activity.user?.name ?? 'Usuario eliminado'}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <NotesPanel notes={data.notes} projectId={projectId!} taskId={data._id} />
              </>
            )}
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  )
}
