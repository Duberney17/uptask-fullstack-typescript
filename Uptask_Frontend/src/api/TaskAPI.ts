import { isAxiosError } from 'axios'
import api from '@/lib/axios'
import {
  createTaskResponseSchema,
  deleteTaskResponseSchema,
  taskDetailsSchema,
  updateTaskResponseSchema,
  type Project,
  type Task,
  type TaskFormData,
} from '@/types'

type CreateTaskParams = {
  projectId: Project['_id']
  formData: TaskFormData
}

export async function createTask({ projectId, formData }: CreateTaskParams) {
  try {
    const { data } = await api.post(`/projects/${projectId}/tasks`, formData)

    const result = createTaskResponseSchema.safeParse(data)
    if (!result.success) {
      throw new Error('La respuesta del servidor no es válida')
    }
    return result.data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      const { errors, error: serverError } = error.response.data
      throw new Error(errors?.[0]?.msg ?? serverError ?? 'Hubo un error al crear la tarea')
    }
    throw error
  }
}

type GetTaskByIdParams = {
  projectId: Project['_id']
  taskId: Task['_id']
}

export async function getTaskById({ projectId, taskId }: GetTaskByIdParams) {
  try {
    const { data } = await api.get(`/projects/${projectId}/tasks/${taskId}`)

    const result = taskDetailsSchema.safeParse(data)
    if (!result.success) {
      throw new Error('La respuesta del servidor no es válida')
    }
    return result.data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error ?? 'Hubo un error al obtener la tarea')
    }
    throw error
  }
}

type UpdateTaskParams = {
  projectId: Project['_id']
  taskId: Task['_id']
  formData: TaskFormData
}

export async function updateTask({ projectId, taskId, formData }: UpdateTaskParams) {
  try {
    const { data } = await api.put(`/projects/${projectId}/tasks/${taskId}`, formData)

    const result = updateTaskResponseSchema.safeParse(data)
    if (!result.success) {
      throw new Error('La respuesta del servidor no es válida')
    }
    return result.data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      const { errors, error: serverError } = error.response.data
      throw new Error(errors?.[0]?.msg ?? serverError ?? 'Hubo un error al editar la tarea')
    }
    throw error
  }
}

type DeleteTaskParams = {
  projectId: Project['_id']
  taskId: Task['_id']
}

export async function deleteTask({ projectId, taskId }: DeleteTaskParams) {
  try {
    const { data } = await api.delete(`/projects/${projectId}/tasks/${taskId}`)

    const result = deleteTaskResponseSchema.safeParse(data)
    if (!result.success) {
      throw new Error('La respuesta del servidor no es válida')
    }
    return result.data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error ?? 'Hubo un error al eliminar la tarea')
    }
    throw error
  }
}

type UpdateStatusParams = {
  projectId: Project['_id']
  taskId: Task['_id']
  status: Task['status']
}

export async function updateStatus({ projectId, taskId, status }: UpdateStatusParams) {
  try {
    const { data } = await api.post(`/projects/${projectId}/tasks/${taskId}/status`, { status })

    const result = updateTaskResponseSchema.safeParse(data)
    if (!result.success) {
      throw new Error('La respuesta del servidor no es válida')
    }
    return result.data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      const { errors, error: serverError } = error.response.data
      throw new Error(errors?.[0]?.msg ?? serverError ?? 'Hubo un error al cambiar el estado')
    }
    throw error
  }
}
