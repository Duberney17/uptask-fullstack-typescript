import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import ErrorMessage from '@/components/ErrorMessage'
import type { TaskFormData } from '@/types'

type TaskFormProps = {
  register: UseFormRegister<TaskFormData>
  errors: FieldErrors<TaskFormData>
}

export default function TaskForm({ register, errors }: TaskFormProps) {
  return (
    <>
      <div className="flex flex-col gap-3">
        <label htmlFor="name" className="text-sm uppercase font-bold">
          Nombre de la tarea
        </label>
        <input
          id="name"
          type="text"
          placeholder="Nombre de la tarea"
          className="w-full p-3 border border-gray-300 rounded-lg"
          {...register('name', {
            required: 'El nombre de la tarea es obligatorio',
          })}
        />
        {errors.name && <ErrorMessage>{errors.name.message}</ErrorMessage>}
      </div>

      <div className="flex flex-col gap-3">
        <label htmlFor="description" className="text-sm uppercase font-bold">
          Descripción de la tarea
        </label>
        <textarea
          id="description"
          placeholder="Descripción de la tarea"
          className="w-full p-3 border border-gray-300 rounded-lg"
          {...register('description', {
            required: 'La descripción de la tarea es obligatoria',
          })}
        />
        {errors.description && <ErrorMessage>{errors.description.message}</ErrorMessage>}
      </div>
    </>
  )
}
