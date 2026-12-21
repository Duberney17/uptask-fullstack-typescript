import { useParams } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { addUserToProject } from '@/api/TeamAPI'
import type { TeamMember } from '@/types'

type SearchResultProps = {
  user: TeamMember
  onAdded: () => void
}

export default function SearchResult({ user, onAdded }: SearchResultProps) {
  const { projectId } = useParams()
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: addUserToProject,
    onError: (error) => {
      toast.error(error.message)
    },
    onSuccess: (message) => {
      queryClient.invalidateQueries({ queryKey: ['projectTeam', projectId] })
      toast.success(message)
      onAdded()
    },
  })

  return (
    <div className="rounded-xl border border-gray-200 p-5">
      <p className="text-sm font-bold uppercase text-gray-500">Resultado</p>
      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="truncate text-lg font-bold text-gray-800">{user.name}</p>
          <p className="truncate text-sm text-gray-500">{user.email}</p>
        </div>
        <button
          type="button"
          disabled={mutation.isPending}
          onClick={() => mutation.mutate({ projectId: projectId!, userId: user._id })}
          className="rounded-lg bg-purple-500 px-5 py-2.5 font-bold text-white transition-colors hover:bg-purple-600 cursor-pointer disabled:opacity-60"
        >
          Agregar al Proyecto
        </button>
      </div>
    </div>
  )
}
