import { isAxiosError } from 'axios'
import api from '@/lib/axios'
import {
  messageResponseSchema,
  teamMembersSchema,
  userSchema,
  type Project,
  type TeamMember,
  type TeamMemberForm,
} from '@/types'

function toApiError(error: unknown, fallback: string) {
  if (isAxiosError(error) && error.response) {
    const { errors, error: serverError } = error.response.data
    return new Error(errors?.[0]?.msg ?? serverError ?? fallback)
  }
  return error instanceof Error ? error : new Error(fallback)
}

type FindUserParams = {
  projectId: Project['_id']
  formData: TeamMemberForm
}

export async function findUserByEmail({ projectId, formData }: FindUserParams) {
  try {
    const { data } = await api.post(`/projects/${projectId}/team/find`, formData)
    const result = userSchema.safeParse(data)
    if (!result.success) {
      throw new Error('La respuesta del servidor no es válida')
    }
    return result.data
  } catch (error) {
    throw toApiError(error, 'Hubo un error al buscar el usuario')
  }
}

export async function getProjectTeam(projectId: Project['_id']) {
  try {
    const { data } = await api.get(`/projects/${projectId}/team`)
    const result = teamMembersSchema.safeParse(data)
    if (!result.success) {
      throw new Error('La respuesta del servidor no es válida')
    }
    return result.data
  } catch (error) {
    throw toApiError(error, 'Hubo un error al obtener el equipo')
  }
}

type MemberParams = {
  projectId: Project['_id']
  userId: TeamMember['_id']
}

export async function addUserToProject({ projectId, userId }: MemberParams) {
  try {
    const { data } = await api.post(`/projects/${projectId}/team`, { id: userId })
    const result = messageResponseSchema.safeParse(data)
    if (!result.success) {
      throw new Error('La respuesta del servidor no es válida')
    }
    return result.data.message
  } catch (error) {
    throw toApiError(error, 'Hubo un error al agregar el colaborador')
  }
}

export async function removeUserFromProject({ projectId, userId }: MemberParams) {
  try {
    const { data } = await api.delete(`/projects/${projectId}/team/${userId}`)
    const result = messageResponseSchema.safeParse(data)
    if (!result.success) {
      throw new Error('La respuesta del servidor no es válida')
    }
    return result.data.message
  } catch (error) {
    throw toApiError(error, 'Hubo un error al quitar el colaborador')
  }
}
