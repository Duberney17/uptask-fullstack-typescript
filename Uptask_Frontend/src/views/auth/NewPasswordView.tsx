import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import AuthCard from '@/components/auth/AuthCard'
import PinInput from '@/components/auth/PinInput'
import FormField from '@/components/auth/FormField'
import SubmitButton from '@/components/auth/SubmitButton'
import { updatePasswordWithToken, validateToken } from '@/api/AuthAPI'
import type { ConfirmToken, NewPasswordForm } from '@/types'

export default function NewPasswordView() {
  const [token, setToken] = useState<ConfirmToken['token']>('')
  const [isValidToken, setIsValidToken] = useState(false)
  const navigate = useNavigate()

  const validateMutation = useMutation({
    mutationFn: validateToken,
    onError: (error) => {
      toast.error(error.message)
      setToken('')
    },
    onSuccess: (message) => {
      toast.success(message)
      setIsValidToken(true)
    },
  })

  const initialValues: NewPasswordForm = {
    password: '',
    password_confirmation: '',
  }

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<NewPasswordForm>({ defaultValues: initialValues })

  const password = watch('password')

  const updateMutation = useMutation({
    mutationFn: updatePasswordWithToken,
    onError: (error) => {
      toast.error(error.message)
    },
    onSuccess: (message) => {
      toast.success(message)
      navigate('/auth/login')
    },
  })

  const handleNewPassword = (formData: NewPasswordForm) => updateMutation.mutate({ formData, token })

  return (
    <AuthCard
      title="Restablecer Password"
      subtitle={
        isValidToken ? (
          <>
            Define tu <span className="font-bold text-fuchsia-400">nuevo password</span>
          </>
        ) : (
          <>
            Ingresa el código que recibiste <span className="font-bold text-fuchsia-400">por email</span>
          </>
        )
      }
      footer={
        <Link to="/auth/forgot-password" className="hover:text-white">
          ¿No te llegó el código o expiró? Solicita uno nuevo
        </Link>
      }
    >
      {!isValidToken ? (
        <>
          <p className="mb-6 text-center text-lg font-bold text-gray-700">Código de 6 dígitos</p>
          <PinInput
            value={token}
            onChange={setToken}
            onComplete={(value) => validateMutation.mutate({ token: value })}
            disabled={validateMutation.isPending}
          />
        </>
      ) : (
        <form onSubmit={handleSubmit(handleNewPassword)} className="space-y-6" noValidate>
          <FormField
            id="password"
            label="Nuevo Password"
            type="password"
            placeholder="Password de al menos 8 caracteres"
            error={errors.password}
            registration={register('password', {
              required: 'El password es obligatorio',
              minLength: { value: 8, message: 'El password debe tener al menos 8 caracteres' },
            })}
          />
          <FormField
            id="password_confirmation"
            label="Repetir Password"
            type="password"
            placeholder="Repite el password"
            error={errors.password_confirmation}
            registration={register('password_confirmation', {
              required: 'Repetir el password es obligatorio',
              validate: (value) => value === password || 'Los passwords no son iguales',
            })}
          />
          <SubmitButton label="Guardar Password" isPending={updateMutation.isPending} />
        </form>
      )}
    </AuthCard>
  )
}
