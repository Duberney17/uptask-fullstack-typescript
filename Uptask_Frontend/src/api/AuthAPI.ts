import { isAxiosError } from 'axios'
import api, { AUTH_TOKEN_KEY } from '@/lib/axios'
import {
  loginResponseSchema,
  messageResponseSchema,
  userSchema,
  type ConfirmToken,
  type ForgotPasswordForm,
  type NewPasswordForm,
  type RequestConfirmationCodeForm,
  type UpdateCurrentUserPasswordForm,
  type UserLoginForm,
  type UserProfileForm,
  type UserRegistrationForm,
} from '@/types'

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
  return result.data.message
}

export async function createAccount(formData: UserRegistrationForm) {
  try {
    const { data } = await api.post('/auth/create-account', formData)
    return parseMessage(data)
  } catch (error) {
    throw toApiError(error, 'Hubo un error al crear la cuenta')
  }
}

export async function confirmAccount(formData: ConfirmToken) {
  try {
    const { data } = await api.post('/auth/confirm-account', formData)
    return parseMessage(data)
  } catch (error) {
    throw toApiError(error, 'Hubo un error al confirmar la cuenta')
  }
}

export async function requestConfirmationCode(formData: RequestConfirmationCodeForm) {
  try {
    const { data } = await api.post('/auth/request-code', formData)
    return parseMessage(data)
  } catch (error) {
    throw toApiError(error, 'Hubo un error al solicitar el código')
  }
}

export async function login(formData: UserLoginForm) {
  try {
    const { data } = await api.post('/auth/login', formData)
    const result = loginResponseSchema.safeParse(data)
    if (!result.success) {
      throw new Error('La respuesta del servidor no es válida')
    }
    localStorage.setItem(AUTH_TOKEN_KEY, result.data.token)
    return result.data
  } catch (error) {
    throw toApiError(error, 'Hubo un error al iniciar sesión')
  }
}

export async function forgotPassword(formData: ForgotPasswordForm) {
  try {
    const { data } = await api.post('/auth/forgot-password', formData)
    return parseMessage(data)
  } catch (error) {
    throw toApiError(error, 'Hubo un error al solicitar el cambio de password')
  }
}

export async function validateToken(formData: ConfirmToken) {
  try {
    const { data } = await api.post('/auth/validate-token', formData)
    return parseMessage(data)
  } catch (error) {
    throw toApiError(error, 'Hubo un error al validar el código')
  }
}

type UpdatePasswordParams = {
  formData: NewPasswordForm
  token: ConfirmToken['token']
}

export async function updatePasswordWithToken({ formData, token }: UpdatePasswordParams) {
  try {
    const { data } = await api.post(`/auth/update-password/${token}`, formData)
    return parseMessage(data)
  } catch (error) {
    throw toApiError(error, 'Hubo un error al actualizar el password')
  }
}

export async function getUser() {
  try {
    const { data } = await api.get('/auth/user')
    const result = userSchema.safeParse(data)
    if (!result.success) {
      throw new Error('La respuesta del servidor no es válida')
    }
    return result.data
  } catch (error) {
    throw toApiError(error, 'Hubo un error al obtener el usuario')
  }
}

export async function updateProfile(formData: UserProfileForm) {
  try {
    const { data } = await api.put('/auth/profile', formData)
    return parseMessage(data)
  } catch (error) {
    throw toApiError(error, 'Hubo un error al actualizar el perfil')
  }
}

export async function changePassword(formData: UpdateCurrentUserPasswordForm) {
  try {
    const { data } = await api.post('/auth/update-password', formData)
    return parseMessage(data)
  } catch (error) {
    throw toApiError(error, 'Hubo un error al cambiar el password')
  }
}
