import { isAxiosError } from 'axios'
import api from '@/lib/axios'
import { messageResponseSchema, type Note, type NoteFormData, type Project, type Task } from '@/types'

function toApiError(error: unknown, fallback: string) {
  if (isAxiosError(error) && error.response) {
    const { errors, error: serverError } = error.response.data
    return new Error(errors?.[0]?.msg ?? serverError ?? fallback)
  }
  return error instanceof Error ? error : new Error(fallback)
}

function parseMessage(data: unknown) {
  const result = messageResponseSchema.safeParse(data)
  if (!result.success) {
    throw new Error('La respuesta del servidor no es válida')
  }
  return result.data
}

type CreateNoteParams = {
  projectId: Project['_id']
  taskId: Task['_id']
  formData: NoteFormData
}

export async function createNote({ projectId, taskId, formData }: CreateNoteParams) {
  try {
    const { data } = await api.post(`/projects/${projectId}/tasks/${taskId}/notes`, formData)
    return parseMessage(data)
  } catch (error) {
    throw toApiError(error, 'Hubo un error al crear la nota')
  }
}

type DeleteNoteParams = {
  projectId: Project['_id']
  taskId: Task['_id']
  noteId: Note['_id']
}

export async function deleteNote({ projectId, taskId, noteId }: DeleteNoteParams) {
  try {
    const { data } = await api.delete(`/projects/${projectId}/tasks/${taskId}/notes/${noteId}`)
    return parseMessage(data)
  } catch (error) {
    throw toApiError(error, 'Hubo un error al eliminar la nota')
  }
}
