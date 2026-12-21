import { Link } from 'react-router-dom'
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilSquareIcon,
  TrashIcon,
  UserIcon,
} from '@heroicons/react/20/solid'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { deleteProject } from '@/api/ProjectAPI'
import type { Project } from '@/types'

import { useAuth } from '@/hooks/useAuth'
import { isManager } from '@/utils'

type ProjectCardProps = {
  project: Project
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const queryClient = useQueryClient()
  const { data: user } = useAuth()
  const canManage = !!user && isManager(project.manager, user._id)

  const mutation = useMutation({
    mutationFn: deleteProject,
    onError: (error) => {
      toast.error(error.message)
    },
    onSuccess: ({ message }) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      toast.success(message)
    },
  })

  return (
    <li className="group relative flex flex-col rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200 transition hover:shadow-lg hover:-translate-y-0.5">
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-xl font-black text-purple-700">
          {project.projectName.charAt(0).toUpperCase()}
        </div>

        <div className="min-w-0 flex-1">
          {canManage ? (
            <span className="mb-1 inline-block rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-600 ring-1 ring-indigo-200">
              Manager
            </span>
          ) : (
            <span className="mb-1 inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-600 ring-1 ring-emerald-200">
              Colaborador
            </span>
          )}
          <p className="truncate text-xl font-bold text-gray-800">{project.projectName}</p>
          <p className="mt-1 flex items-center gap-1 text-sm text-gray-500">
            <UserIcon className="h-4 w-4" />
            <span className="truncate">{project.clientName}</span>
          </p>
        </div>

        <Menu as="div" className="relative">
          <MenuButton className="-m-2 rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 cursor-pointer focus:outline-none">
            <span className="sr-only">Opciones</span>
            <EllipsisVerticalIcon className="h-6 w-6" />
          </MenuButton>

          <MenuItems
            transition
            anchor="bottom end"
            className="z-20 mt-2 w-48 origin-top-right rounded-xl bg-white py-2 shadow-lg ring-1 ring-gray-900/5 focus:outline-none transition data-closed:scale-95 data-closed:opacity-0 data-enter:duration-100 data-enter:ease-out data-leave:duration-75 data-leave:ease-in"
          >
            <MenuItem>
              <Link
                to={`/projects/${project._id}`}
                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 data-focus:bg-gray-50 data-focus:text-purple-700"
              >
                <EyeIcon className="h-4 w-4" />
                Ver Proyecto
              </Link>
            </MenuItem>
            {canManage && (
              <>
                <MenuItem>
                  <Link
                    to={`/projects/${project._id}/edit`}
                    className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 data-focus:bg-gray-50 data-focus:text-purple-700"
                  >
                    <PencilSquareIcon className="h-4 w-4" />
                    Editar Proyecto
                  </Link>
                </MenuItem>
                <div className="my-1 border-t border-gray-100" />
                <MenuItem>
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-500 data-focus:bg-red-50 cursor-pointer"
                    onClick={() => mutation.mutate(project._id)}
                  >
                    <TrashIcon className="h-4 w-4" />
                    Eliminar Proyecto
                  </button>
                </MenuItem>
              </>
            )}
          </MenuItems>
        </Menu>
      </div>

      <p className="mt-5 line-clamp-3 text-sm leading-6 text-gray-600">{project.description}</p>
    </li>
  )
}
