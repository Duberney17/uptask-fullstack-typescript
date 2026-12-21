import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import AuthCard from '@/components/auth/AuthCard'
import FormField from '@/components/auth/FormField'
import SubmitButton from '@/components/auth/SubmitButton'
import { login } from '@/api/AuthAPI'
import type { UserLoginForm } from '@/types'

export default function LoginView() {
  const initialValues: UserLoginForm = {
    email: '',
    password: '',
  }

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UserLoginForm>({ defaultValues: initialValues })

  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: login,
    onError: (error) => {
      toast.error(error.message)
    },
    onSuccess: ({ message }) => {
      queryClient.removeQueries({ queryKey: ['user'] })
      toast.success(message)
      navigate('/')
    },
  })

  const handleLogin = (formData: UserLoginForm) => mutation.mutate(formData)

  return (
    <AuthCard
      title="Iniciar Sesión"
      subtitle={
        <>
          Comienza a planear tus proyectos <span className="font-bold text-fuchsia-400">iniciando sesión</span>
        </>
      }
      footer={
        <>
          <Link to="/auth/register" className="hover:text-white">
            ¿No tienes cuenta? Crea una
          </Link>
          <Link to="/auth/forgot-password" className="hover:text-white">
            ¿Olvidaste tu password? Restablécelo
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(handleLogin)} className="space-y-6" noValidate>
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
          id="password"
          label="Password"
          type="password"
          placeholder="Password de registro"
          error={errors.password}
          registration={register('password', { required: 'El password es obligatorio' })}
        />
        <SubmitButton label="Iniciar Sesión" isPending={mutation.isPending} />
      </form>
    </AuthCard>
  )
}
