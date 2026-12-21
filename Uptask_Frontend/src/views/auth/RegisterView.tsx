import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import AuthCard from '@/components/auth/AuthCard'
import FormField from '@/components/auth/FormField'
import SubmitButton from '@/components/auth/SubmitButton'
import { createAccount } from '@/api/AuthAPI'
import type { UserRegistrationForm } from '@/types'

export default function RegisterView() {
  const initialValues: UserRegistrationForm = {
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  }

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<UserRegistrationForm>({ defaultValues: initialValues })

  const password = watch('password')

  const mutation = useMutation({
    mutationFn: createAccount,
    onError: (error) => {
      toast.error(error.message)
    },
    onSuccess: (message) => {
      toast.success(message)
      reset()
    },
  })

  const handleRegister = (formData: UserRegistrationForm) => mutation.mutate(formData)

  return (
    <AuthCard
      title="Crear Cuenta"
      subtitle={
        <>
          Llena el formulario para <span className="font-bold text-fuchsia-400">crear tu cuenta</span>
        </>
      }
      footer={
        <>
          <Link to="/auth/login" className="hover:text-white">
            ¿Ya tienes cuenta? Inicia sesión
          </Link>
          <Link to="/auth/forgot-password" className="hover:text-white">
            ¿Olvidaste tu password? Restablécelo
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(handleRegister)} className="space-y-6" noValidate>
        <FormField
          id="email"
          label="Email"
          type="email"
          placeholder="Email de registro"
          error={errors.email}
          registration={register('email', {
            required: 'El email es obligatorio',
            pattern: { value: /\S+@\S+\.\S+/, message: 'El email no es válido' },
          })}
        />
        <FormField
          id="name"
          label="Nombre"
          type="text"
          placeholder="Nombre de registro"
          error={errors.name}
          registration={register('name', { required: 'El nombre es obligatorio' })}
        />
        <FormField
          id="password"
          label="Password"
          type="password"
          placeholder="Password de registro"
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
        <SubmitButton label="Crear Cuenta" isPending={mutation.isPending} />
      </form>
    </AuthCard>
  )
}
