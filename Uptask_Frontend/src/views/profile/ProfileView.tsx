import { useForm } from 'react-hook-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { updateProfile } from '@/api/AuthAPI'
import { useAuth } from '@/hooks/useAuth'
import FormField from '@/components/auth/FormField'
import SubmitButton from '@/components/auth/SubmitButton'
import type { UserProfileForm } from '@/types'

export default function ProfileView() {
  const { data: user } = useAuth()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UserProfileForm>({
    defaultValues: { name: '', email: '' },
    values: user && { name: user.name, email: user.email },
  })

  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: updateProfile,
    onError: (error) => {
      toast.error(error.message)
    },
    onSuccess: (message) => {
      queryClient.invalidateQueries({ queryKey: ['user'] })
      toast.success(message)
    },
  })

  const handleEditProfile = (formData: UserProfileForm) => mutation.mutate(formData)

  return (
    <>
      <h1 className="text-4xl font-black text-gray-800">Mi Perfil</h1>
      <p className="mt-3 text-lg text-gray-500">Aquí puedes actualizar tu información</p>

      <form
        onSubmit={handleSubmit(handleEditProfile)}
        className="mt-8 space-y-5 rounded-2xl bg-white p-6 sm:p-10 shadow-sm"
        noValidate
      >
        <FormField
          id="name"
          label="Nombre"
          placeholder="Tu nombre"
          registration={register('name', { required: 'El nombre es obligatorio' })}
          error={errors.name}
        />
        <FormField
          id="email"
          label="Email"
          type="email"
          placeholder="Tu email"
          registration={register('email', {
            required: 'El email es obligatorio',
            pattern: { value: /\S+@\S+\.\S+/, message: 'El email no es válido' },
          })}
          error={errors.email}
        />
        <SubmitButton label="Guardar Cambios" isPending={mutation.isPending} />
      </form>
    </>
  )
}
