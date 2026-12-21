import { useParams, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import TaskForm from '@/components/tasks/TaskForm'
import { createTask } from '@/api/TaskAPI'
import type { TaskFormData } from '@/types'

export default function AddTaskModal() {
  const [searchParams, setSearchParams] = useSearchParams()
  const show = searchParams.get('newTask') === 'true'

  const initialValues: TaskFormData = {
    name: '',
    description: '',
  }

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TaskFormData>({ defaultValues: initialValues })

  const closeModal = () => {
    setSearchParams({}, { replace: true })
    reset()
  }

  const { projectId } = useParams()
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: createTask,
    onError: (error) => {
      toast.error(error.message)
    },
    onSuccess: ({ message, task }) => {
      console.log('Tarea creada:', task)
      queryClient.invalidateQueries({ queryKey: ['project', projectId] })
      toast.success(message)
      closeModal()
    },
  })

  const handleCreateTask = (formData: TaskFormData) => {
    mutation.mutate({ projectId: projectId!, formData })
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
            className="w-full max-w-2xl rounded-2xl bg-white p-10 shadow-xl transition duration-300 ease-out data-closed:scale-95 data-closed:opacity-0"
          >
            <DialogTitle as="h3" className="text-4xl font-black">
              Nueva Tarea
            </DialogTitle>
            <p className="mt-3 text-lg text-gray-500">
              Llena el formulario y crea{' '}
              <span className="font-bold text-fuchsia-600">una tarea</span>
            </p>

            <form
              className="mt-10 space-y-5"
              onSubmit={handleSubmit(handleCreateTask)}
              noValidate
            >
              <TaskForm register={register} errors={errors} />

              <input
                type="submit"
                value="Guardar Tarea"
                className="w-full rounded-lg bg-fuchsia-600 p-3 font-bold uppercase text-white transition-colors hover:bg-fuchsia-700 cursor-pointer"
              />
            </form>
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  )
}
