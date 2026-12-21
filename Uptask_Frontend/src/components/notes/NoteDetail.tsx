import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { TrashIcon } from '@heroicons/react/20/solid'
import { deleteNote } from '@/api/NoteAPI'
import { useAuth } from '@/hooks/useAuth'
import { formatDate } from '@/utils'
import type { Note, Project, Task } from '@/types'

type NoteDetailProps = {
  note: Note
  projectId: Project['_id']
  taskId: Task['_id']
}

export default function NoteDetail({ note, projectId, taskId }: NoteDetailProps) {
  const { data: user } = useAuth()
  const canDelete = !!user && user._id === note.createdBy._id

  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: deleteNote,
    onError: (error) => {
      toast.error(error.message)
    },
    onSuccess: ({ message }) => {
      queryClient.invalidateQueries({ queryKey: ['task', taskId] })
      toast.success(message)
    },
  })

  return (
    <li className="flex items-start justify-between gap-4 rounded-lg bg-gray-50 px-4 py-3">
      <div className="min-w-0">
        <p className="wrap-break-word text-gray-700">{note.content}</p>
        <p className="mt-1 text-xs text-gray-400">
          <span className="font-bold text-gray-500">{note.createdBy.name}</span> ·{' '}
          {formatDate(note.createdAt)}
        </p>
      </div>
      {canDelete && (
        <button
          type="button"
          title="Eliminar nota"
          disabled={mutation.isPending}
          onClick={() => mutation.mutate({ projectId, taskId, noteId: note._id })}
          className="shrink-0 rounded-md p-1 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600 cursor-pointer disabled:opacity-50"
        >
          <TrashIcon className="h-5 w-5" />
        </button>
      )}
    </li>
  )
}
