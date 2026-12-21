import { isAxiosError } from 'axios'
import api from '@/lib/axios'
import {
  createProjectResponseSchema,
  dashboardProjectSchema,
  deleteProjectResponseSchema,
  projectDetailsSchema,
  updateProjectResponseSchema,
  type Project,
  type ProjectFormData,
} from '@/types'

export async function createProject(formData: ProjectFormData) {
  try {
    const { data } = await api.post('/projects', formData)

    const result = createProjectResponseSchema.safeParse(data)
    if (!result.success) {
      throw new Error('La respuesta del servidor no es válida')
    }
    return result.data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      const { errors, error: serverError } = error.response.data
      throw new Error(errors?.[0]?.msg ?? serverError ?? 'Hubo un error al crear el proyecto')
    }
    throw error
  }
}

export async function getProjects() {
  try {
    const { data } = await api.get('/projects')

    const result = dashboardProjectSchema.safeParse(data)
    if (!result.success) {
      throw new Error('La respuesta del servidor no es válida')
    }
    return result.data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error ?? 'Hubo un error al obtener los proyectos')
    }
    throw error
  }
}

export async function getProjectById(id: Project['_id']) {
  try {
    const { data } = await api.get(`/projects/${id}`)

    const result = projectDetailsSchema.safeParse(data)
    if (!result.success) {
      throw new Error('La respuesta del servidor no es válida')
    }
    return result.data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      const { errors, error: serverError } = error.response.data
      throw new Error(errors?.[0]?.msg ?? serverError ?? 'Hubo un error al obtener el proyecto')
    }
    throw error
  }
}

type UpdateProjectParams = {
  projectId: Project['_id']
  formData: ProjectFormData
}

export async function updateProject({ projectId, formData }: UpdateProjectParams) {
  try {
    const { data } = await api.put(`/projects/${projectId}`, formData)

    const result = updateProjectResponseSchema.safeParse(data)
    if (!result.success) {
      throw new Error('La respuesta del servidor no es válida')
    }
    return result.data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      const { errors, error: serverError } = error.response.data
      throw new Error(errors?.[0]?.msg ?? serverError ?? 'Hubo un error al editar el proyecto')
    }
    throw error
  }
}

export async function deleteProject(id: Project['_id']) {
  try {
    const { data } = await api.delete(`/projects/${id}`)

    const result = deleteProjectResponseSchema.safeParse(data)
    if (!result.success) {
      throw new Error('La respuesta del servidor no es válida')
    }
    return result.data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      const { errors, error: serverError } = error.response.data
      throw new Error(errors?.[0]?.msg ?? serverError ?? 'Hubo un error al eliminar el proyecto')
    }
    throw error
  }
}
