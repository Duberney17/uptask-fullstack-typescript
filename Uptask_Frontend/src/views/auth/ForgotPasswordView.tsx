import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import AuthCard from '@/components/auth/AuthCard'
import FormField from '@/components/auth/FormField'
import SubmitButton from '@/components/auth/SubmitButton'
import { forgotPassword } from '@/api/AuthAPI'
import type { ForgotPasswordForm } from '@/types'

export default function ForgotPasswordView() {
  const initialValues: ForgotPasswordForm = {
    email: '',
  }

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ForgotPasswordForm>({ defaultValues: initialValues })

  const mutation = useMutation({
    mutationFn: forgotPassword,
    onError: (error) => {
      toast.error(error.message)
    },
    onSuccess: (message) => {
      toast.success(message)
      reset()
    },
  })

  const handleForgotPassword = (formData: ForgotPasswordForm) => mutation.mutate(formData)

  return (
    <AuthCard
      title="Restablecer Password"
      subtitle={
        <>
          ¿Olvidaste tu password? Coloca tu email <span className="font-bold text-fuchsia-400">y restablécelo</span>
        </>
      }
      footer={
        <>
          <Link to="/auth/new-password" className="hover:text-white">
            ¿Ya tienes el código? Define tu nuevo password
          </Link>
          <Link to="/auth/login" className="hover:text-white">
            ¿Ya tienes cuenta? Inicia sesión
          </Link>
          <Link to="/auth/register" className="hover:text-white">
            ¿No tienes cuenta? Crea una
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(handleForgotPassword)} className="space-y-6" noValidate>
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
        <SubmitButton label="Enviar Instrucciones" isPending={mutation.isPending} />
      </form>
    </AuthCard>
  )
}
