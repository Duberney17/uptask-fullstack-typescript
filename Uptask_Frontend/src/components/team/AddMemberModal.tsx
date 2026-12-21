import { useParams, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import ErrorMessage from '@/components/ErrorMessage'
import SearchResult from '@/components/team/SearchResult'
import { findUserByEmail } from '@/api/TeamAPI'
import type { TeamMemberForm } from '@/types'

export default function AddMemberModal() {
  const [searchParams, setSearchParams] = useSearchParams()
  const show = searchParams.get('addMember') === 'true'
  const { projectId } = useParams()

  const initialValues: TeamMemberForm = {
    email: '',
  }

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TeamMemberForm>({ defaultValues: initialValues })

  const mutation = useMutation({
    mutationFn: findUserByEmail,
  })

  const closeModal = () => {
    setSearchParams({}, { replace: true })
    reset()
    mutation.reset()
  }

  const handleSearchUser = (formData: TeamMemberForm) => {
    mutation.mutate({ projectId: projectId!, formData })
  }

  return (
    <Dialog open={show} onClose={closeModal} className="relative z-50">
      <DialogBackdrop
        transition
        className="fixed inset-0 bg-black/60 transition duration-300 ease-out data-closed:opacity-0"
      />

      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4">
          <DialogPanel
            transition
            className="w-full max-w-2xl rounded-2xl bg-white p-6 sm:p-10 shadow-xl transition duration-300 ease-out data-closed:scale-95 data-closed:opacity-0"
          >
            <DialogTitle as="h3" className="text-3xl sm:text-4xl font-black">
              Agregar Colaborador
            </DialogTitle>
            <p className="mt-3 text-lg text-gray-500">
              Busca al colaborador por su email para{' '}
              <span className="font-bold text-fuchsia-600">agregarlo al proyecto</span>
            </p>

            <form
              className="mt-8 space-y-5"
              onSubmit={handleSubmit(handleSearchUser)}
              noValidate
            >
              <div className="flex flex-col gap-2">
                <label htmlFor="email" className="text-sm font-bold uppercase text-gray-700">
                  Email del usuario
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="Email del usuario a agregar"
                  className="w-full rounded-lg border border-gray-300 p-3 focus:border-fuchsia-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-200"
                  {...register('email', {
                    required: 'El email es obligatorio',
                    pattern: { value: /\S+@\S+\.\S+/, message: 'El email no es válido' },
                  })}
                />
                {errors.email && <ErrorMessage>{errors.email.message}</ErrorMessage>}
              </div>

              <input
                type="submit"
                value={mutation.isPending ? 'Buscando...' : 'Buscar Usuario'}
                disabled={mutation.isPending}
                className="w-full rounded-lg bg-fuchsia-600 p-3 font-bold uppercase text-white transition-colors hover:bg-fuchsia-700 cursor-pointer disabled:opacity-60"
              />
            </form>

            <div className="mt-8">
              {mutation.isError && (
                <p className="text-center font-bold text-red-600">{mutation.error.message}</p>
              )}
              {mutation.data && <SearchResult user={mutation.data} onAdded={closeModal} />}
            </div>
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  )
}
