import TaskCard from '@/components/tasks/TaskCard'
import type { Task } from '@/types'

type TaskListProps = {
  tasks: Task[]
  canEdit: boolean
}

const statusColumns: { status: Task['status']; label: string; color: string }[] = [
  { status: 'pending', label: 'Pendiente', color: 'border-t-slate-500' },
  { status: 'onHold', label: 'En Espera', color: 'border-t-red-500' },
  { status: 'inProgress', label: 'En Progreso', color: 'border-t-blue-500' },
  { status: 'underReview', label: 'En Revisión', color: 'border-t-amber-500' },
  { status: 'completed', label: 'Completado', color: 'border-t-emerald-500' },
]

export default function TaskList({ tasks, canEdit }: TaskListProps) {
  return (
    <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
      {statusColumns.map(({ status, label, color }) => {
        const tasksInColumn = tasks.filter((task) => task.status === status)

        return (
          <div key={status} className="min-w-0">
            <h3
              className={`flex items-center justify-between rounded-xl border-t-8 ${color} bg-white px-4 py-3 font-bold text-gray-700 shadow-sm ring-1 ring-gray-200`}
            >
              {label}
              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500">
                {tasksInColumn.length}
              </span>
            </h3>

            <ul className="mt-4 space-y-4">
              {tasksInColumn.length === 0 ? (
                <li className="rounded-xl border-2 border-dashed border-gray-300 p-4 text-center text-sm text-gray-400">
                  No hay tareas
                </li>
              ) : (
                tasksInColumn.map((task) => <TaskCard key={task._id} task={task} canEdit={canEdit} />)
              )}
            </ul>
          </div>
        )
      })}
    </div>
  )
}
