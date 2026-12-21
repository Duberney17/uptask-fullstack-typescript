type SubmitButtonProps = {
  label: string
  isPending?: boolean
}

export default function SubmitButton({ label, isPending = false }: SubmitButtonProps) {
  return (
    <input
      type="submit"
      value={isPending ? 'Enviando...' : label}
      disabled={isPending}
      className="w-full cursor-pointer rounded-lg bg-fuchsia-600 p-3 text-lg font-black uppercase text-white transition-colors hover:bg-fuchsia-700 disabled:cursor-not-allowed disabled:opacity-60"
    />
  )
}
