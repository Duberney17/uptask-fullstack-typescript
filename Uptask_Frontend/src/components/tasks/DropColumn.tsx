import type { ReactNode } from 'react'
import { useDroppable } from '@dnd-kit/core'
import type { Task } from '@/types'

type DropColumnProps = {
  status: Task['status']
  children: ReactNode
}

export default function DropColumn({ status, children }: DropColumnProps) {
  const { isOver, setNodeRef } = useDroppable({ id: status })

  return (
    <ul
      ref={setNodeRef}
      className={`mt-4 min-h-24 space-y-4 rounded-xl p-1 transition-colors ${
        isOver ? 'bg-fuchsia-100 ring-2 ring-fuchsia-300' : ''
      }`}
    >
      {children}
    </ul>
  )
}
