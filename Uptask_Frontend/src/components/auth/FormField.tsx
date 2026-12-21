import type { InputHTMLAttributes } from 'react'
import type { FieldError, UseFormRegisterReturn } from 'react-hook-form'
import ErrorMessage from '@/components/ErrorMessage'

type FormFieldProps = {
  id: string
  label: string
  registration: UseFormRegisterReturn
  error?: FieldError
} & InputHTMLAttributes<HTMLInputElement>

export default function FormField({ id, label, registration, error, ...inputProps }: FormFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-bold uppercase text-gray-700">
        {label}
      </label>
      <input
        id={id}
        className="w-full rounded-lg border border-gray-300 p-3 focus:border-fuchsia-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-200"
        {...inputProps}
        {...registration}
      />
      {error && <ErrorMessage>{error.message}</ErrorMessage>}
    </div>
  )
}
