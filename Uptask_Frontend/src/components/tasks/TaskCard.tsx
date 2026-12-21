import { useParams, useSearchParams } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
import { useDraggable } from '@dnd-kit/core'
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilSquareIcon,
  TrashIcon,
} from '@heroicons/react/20/solid'
import { deleteTask } from '@/api/TaskAPI'
import type { Task } from '@/types'

type TaskCardProps = {
  task: Task
  canEdit: boolean
}

export default function TaskCard({ task, canEdit }: TaskCardProps) {
  const [, setSearchParams] = useSearchParams()

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task._id,
  })

  const dragStyle = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined

  const { projectId } = useParams()
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: deleteTask,
    onError: (error) => {
      toast.error(error.message)
    },
    onSuccess: ({ message }) => {
      queryClient.invalidateQueries({ queryKey: ['project', projectId] })
      toast.success(message)
    },
  })

  return (
    <li
      ref={setNodeRef}
      style={dragStyle}
      {...listeners}
      {...attributes}
      className={`flex touch-manipulation cursor-grab items-start gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-200 ${
        isDragging ? 'relative z-50 cursor-grabbing shadow-xl ring-2 ring-fuchsia-400' : ''
      }`}
    >
      <div className="min-w-0 flex-1">
        <p className="wrap-break-word font-bold text-gray-800">{task.name}</p>
        <p className="mt-1 wrap-break-word text-sm text-gray-500 line-clamp-3">
          {task.description}
        </p>
      </div>

      <Menu as="div" className="relative">
        <MenuButton className="-m-1.5 rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 cursor-pointer focus:outline-none">
          <span className="sr-only">Opciones de la tarea</span>
          <EllipsisVerticalIcon className="h-5 w-5" />
        </MenuButton>

        <MenuItems
          transition
          anchor="bottom end"
          className="z-20 mt-2 w-44 origin-top-right rounded-xl bg-white py-2 shadow-lg ring-1 ring-gray-900/5 focus:outline-none transition data-closed:scale-95 data-closed:opacity-0 data-enter:duration-100 data-enter:ease-out data-leave:duration-75 data-leave:ease-in"
        >
          <MenuItem>
            <button
              type="button"
              className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 data-focus:bg-gray-50 data-focus:text-purple-700 cursor-pointer"
              onClick={() => setSearchParams({ viewTask: task._id })}
            >
              <EyeIcon className="h-4 w-4" />
              Ver Tarea
            </button>
          </MenuItem>
          {canEdit && (
            <>
              <MenuItem>
                <button
                  type="button"
                  className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 data-focus:bg-gray-50 data-focus:text-purple-700 cursor-pointer"
                  onClick={() => setSearchParams({ editTask: task._id })}
                >
                  <PencilSquareIcon className="h-4 w-4" />
                  Editar Tarea
                </button>
              </MenuItem>
              <div className="my-1 border-t border-gray-100" />
              <MenuItem>
                <button
                  type="button"
                  className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-500 data-focus:bg-red-50 cursor-pointer"
                  onClick={() => mutation.mutate({ projectId: projectId!, taskId: task._id })}
                >
                  <TrashIcon className="h-4 w-4" />
                  Eliminar Tarea
                </button>
              </MenuItem>
            </>
          )}
        </MenuItems>
      </Menu>
    </li>
  )
}
