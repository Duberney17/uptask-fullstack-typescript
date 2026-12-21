import { Link, useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import ProjectForm from '@/components/projects/ProjectForm'
import { getProjectById, updateProject } from '@/api/ProjectAPI'
import type { ProjectFormData } from '@/types'

export default function EditProjectView() {
  const { projectId } = useParams()

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['editProject', projectId],
    queryFn: () => getProjectById(projectId!),
    enabled: !!projectId,
    retry: false,
  })

  const initialValues: ProjectFormData = {
    projectName: '',
    clientName: '',
    description: '',
  }

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProjectFormData>({
    defaultValues: initialValues,
    values: data && {
      projectName: data.projectName,
      clientName: data.clientName,
      description: data.description,
    },
  })

  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const mutation = useMutation({
    mutationFn: updateProject,
    onError: (error) => {
      toast.error(error.message)
    },
    onSuccess: ({ message }) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      queryClient.invalidateQueries({ queryKey: ['editProject', projectId] })
      toast.success(message)
      navigate('/')
    },
  })

  const handleForm = (formData: ProjectFormData) => {
    mutation.mutate({ projectId: projectId!, formData })
  }

  if (isLoading) {
    return <p className="py-20 text-center text-gray-500">Cargando proyecto...</p>
  }

  if (isError) {
    return (
      <div className="max-w-3xl mx-auto py-20 text-center">
        <p className="text-xl text-red-600 font-bold">{error.message}</p>
        <Link to="/" className="mt-4 inline-block font-bold text-purple-600 hover:text-purple-700">
          Volver a Proyectos
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-5xl font-black">Editar Proyecto</h1>
      <p className="text-2xl font-light text-gray-500 mt-5">
        Llena el siguiente formulario para editar el proyecto
      </p>

      <nav className="my-5">
        <Link
          className="bg-purple-400 hover:bg-purple-500 px-10 py-3 text-white text-xl font-bold cursor-pointer transition-colors"
          to="/"
        >
          Volver a Proyectos
        </Link>
      </nav>

      <form
        className="mt-10 bg-white shadow-lg p-10 rounded-lg"
        onSubmit={handleSubmit(handleForm)}
        noValidate
      >
        <ProjectForm register={register} errors={errors} />

        <input
          type="submit"
          value="Guardar Cambios"
          className="bg-fuchsia-600 hover:bg-fuchsia-700 w-full p-3 text-white uppercase font-bold cursor-pointer transition-colors"
        />
      </form>
    </div>
  )
}
