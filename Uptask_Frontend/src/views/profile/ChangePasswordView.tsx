import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { changePassword } from '@/api/AuthAPI'
import FormField from '@/components/auth/FormField'
import SubmitButton from '@/components/auth/SubmitButton'
import type { UpdateCurrentUserPasswordForm } from '@/types'

export default function ChangePasswordView() {
  const initialValues: UpdateCurrentUserPasswordForm = {
    current_password: '',
    password: '',
    password_confirmation: '',
  }

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<UpdateCurrentUserPasswordForm>({ defaultValues: initialValues })

  const password = watch('password')

  const mutation = useMutation({
    mutationFn: changePassword,
    onError: (error) => {
      toast.error(error.message)
    },
    onSuccess: (message) => {
      toast.success(message)
      reset()
    },
  })

  const handleChangePassword = (formData: UpdateCurrentUserPasswordForm) =>
    mutation.mutate(formData)

  return (
    <>
      <h1 className="text-4xl font-black text-gray-800">Cambiar Password</h1>
      <p className="mt-3 text-lg text-gray-500">Para cambiarlo, primero escribe tu password actual</p>

      <form
        onSubmit={handleSubmit(handleChangePassword)}
        className="mt-8 space-y-5 rounded-2xl bg-white p-6 sm:p-10 shadow-sm"
        noValidate
      >
        <FormField
          id="current_password"
          label="Password actual"
          type="password"
          placeholder="Tu password actual"
          registration={register('current_password', {
            required: 'El password actual es obligatorio',
          })}
          error={errors.current_password}
        />
        <FormField
          id="password"
          label="Nuevo password"
          type="password"
          placeholder="Mínimo 8 caracteres"
          registration={register('password', {
            required: 'El nuevo password es obligatorio',
            minLength: { value: 8, message: 'El password debe tener al menos 8 caracteres' },
          })}
          error={errors.password}
        />
        <FormField
          id="password_confirmation"
          label="Repetir nuevo password"
          type="password"
          placeholder="Repite el nuevo password"
          registration={register('password_confirmation', {
            validate: (value) => value === password || 'Los passwords no son iguales',
          })}
          error={errors.password_confirmation}
        />
        <SubmitButton label="Cambiar Password" isPending={mutation.isPending} />
      </form>
    </>
  )
}
