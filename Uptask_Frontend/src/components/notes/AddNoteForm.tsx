import { useForm } from 'react-hook-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { createNote } from '@/api/NoteAPI'
import ErrorMessage from '@/components/ErrorMessage'
import type { NoteFormData, Project, Task } from '@/types'

type AddNoteFormProps = {
  projectId: Project['_id']
  taskId: Task['_id']
}

export default function AddNoteForm({ projectId, taskId }: AddNoteFormProps) {
  const initialValues: NoteFormData = { content: '' }

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NoteFormData>({ defaultValues: initialValues })

  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: createNote,
    onError: (error) => {
      toast.error(error.message)
    },
    onSuccess: ({ message }) => {
      queryClient.invalidateQueries({ queryKey: ['task', taskId] })
      toast.success(message)
      reset()
    },
  })

  const handleAddNote = (formData: NoteFormData) => {
    mutation.mutate({ projectId, taskId, formData })
  }

  return (
    <form onSubmit={handleSubmit(handleAddNote)} className="flex flex-col gap-3" noValidate>
      <label htmlFor="content" className="text-sm font-bold uppercase text-gray-500">
        Agregar nota
      </label>
      <textarea
        id="content"
        rows={3}
        placeholder="Escribe una nota para esta tarea"
        className="w-full rounded-lg border border-gray-300 p-3"
        {...register('content', { required: 'El contenido de la nota es obligatorio' })}
      />
      {errors.content && <ErrorMessage>{errors.content.message}</ErrorMessage>}
      <button
        type="submit"
        disabled={mutation.isPending}
        className="self-end rounded-lg bg-purple-600 px-5 py-2 font-bold text-white transition-colors hover:bg-purple-700 cursor-pointer disabled:opacity-50"
      >
        Crear Nota
      </button>
    </form>
  )
}
