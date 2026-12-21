import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import AuthCard from '@/components/auth/AuthCard'
import FormField from '@/components/auth/FormField'
import SubmitButton from '@/components/auth/SubmitButton'
import { requestConfirmationCode } from '@/api/AuthAPI'
import type { RequestConfirmationCodeForm } from '@/types'

export default function RequestNewCodeView() {
  const initialValues: RequestConfirmationCodeForm = {
    email: '',
  }

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RequestConfirmationCodeForm>({ defaultValues: initialValues })

  const mutation = useMutation({
    mutationFn: requestConfirmationCode,
    onError: (error) => {
      toast.error(error.message)
    },
    onSuccess: (message) => {
      toast.success(message)
      reset()
    },
  })

  const handleRequestCode = (formData: RequestConfirmationCodeForm) => mutation.mutate(formData)

  return (
    <AuthCard
      title="Solicitar Código"
      subtitle={
        <>
          Coloca tu email para recibir <span className="font-bold text-fuchsia-400">un nuevo código</span>
        </>
      }
      footer={
        <>
          <Link to="/auth/confirm-account" className="hover:text-white">
            ¿Ya tienes el código? Confirma tu cuenta
          </Link>
          <Link to="/auth/login" className="hover:text-white">
            ¿Ya tienes cuenta? Inicia sesión
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(handleRequestCode)} className="space-y-6" noValidate>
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
        <SubmitButton label="Enviar Código" isPending={mutation.isPending} />
      </form>
    </AuthCard>
  )
}
