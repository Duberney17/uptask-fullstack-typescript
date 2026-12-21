import AddNoteForm from './AddNoteForm'
import NoteDetail from './NoteDetail'
import type { Note, Project, Task } from '@/types'

type NotesPanelProps = {
  notes: Note[]
  projectId: Project['_id']
  taskId: Task['_id']
}

export default function NotesPanel({ notes, projectId, taskId }: NotesPanelProps) {
  return (
    <div className="mt-8 border-t border-gray-200 pt-8">
      <AddNoteForm projectId={projectId} taskId={taskId} />

      <p className="mt-8 text-sm font-bold uppercase text-gray-500">Notas ({notes.length})</p>
      {notes.length === 0 ? (
        <p className="mt-3 text-sm text-gray-400">Aún no hay notas en esta tarea.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {notes.map((note) => (
            <NoteDetail key={note._id} note={note} projectId={projectId} taskId={taskId} />
          ))}
        </ul>
      )}
    </div>
  )
}
