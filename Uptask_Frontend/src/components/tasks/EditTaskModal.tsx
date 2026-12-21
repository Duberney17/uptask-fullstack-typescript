import { useParams, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import TaskForm from '@/components/tasks/TaskForm'
import { getTaskById, updateTask } from '@/api/TaskAPI'
import type { TaskFormData } from '@/types'

export default function EditTaskModal() {
  const { projectId } = useParams()

  const [searchParams, setSearchParams] = useSearchParams()
  const taskId = searchParams.get('editTask')
  const show = !!taskId

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['task', taskId],
    queryFn: () => getTaskById({ projectId: projectId!, taskId: taskId! }),
    enabled: !!projectId && !!taskId,
    retry: false,
  })

  const initialValues: TaskFormData = {
    name: '',
    description: '',
  }

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TaskFormData>({
    defaultValues: initialValues,
    values: data && {
      name: data.name,
      description: data.description,
    },
  })

  const closeModal = () => {
    setSearchParams({}, { replace: true })
  }

  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: updateTask,
    onError: (error) => {
      toast.error(error.message)
    },
    onSuccess: ({ message }) => {
      queryClient.invalidateQueries({ queryKey: ['project', projectId] })
      queryClient.invalidateQueries({ queryKey: ['task', taskId] })
      toast.success(message)
      closeModal()
    },
  })

  const handleEditTask = (formData: TaskFormData) => {
    mutation.mutate({ projectId: projectId!, taskId: taskId!, formData })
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
            <DialogTitle as="h3" className="text-3xl sm:text-4xl font-black">
              Editar Tarea
            </DialogTitle>
            <p className="mt-3 text-lg text-gray-500">
              Haz cambios a <span className="font-bold text-fuchsia-600">esta tarea</span>
            </p>

            {isLoading && <p className="py-10 text-center text-gray-500">Cargando tarea...</p>}

            {isError && (
              <p className="py-10 text-center font-bold text-red-600">{error.message}</p>
            )}

            {data && (
              <form
                className="mt-10 space-y-5"
                onSubmit={handleSubmit(handleEditTask)}
                noValidate
              >
                <TaskForm register={register} errors={errors} />

                <input
                  type="submit"
                  value="Guardar Cambios"
                  className="w-full rounded-lg bg-fuchsia-600 p-3 font-bold uppercase text-white transition-colors hover:bg-fuchsia-700 cursor-pointer"
                />
              </form>
            )}
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  )
}
