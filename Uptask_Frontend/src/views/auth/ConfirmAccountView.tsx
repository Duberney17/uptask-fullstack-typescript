import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import AuthCard from '@/components/auth/AuthCard'
import PinInput from '@/components/auth/PinInput'
import { confirmAccount } from '@/api/AuthAPI'
import type { ConfirmToken } from '@/types'

export default function ConfirmAccountView() {
  const [token, setToken] = useState<ConfirmToken['token']>('')
  const navigate = useNavigate()

  const mutation = useMutation({
    mutationFn: confirmAccount,
    onError: (error) => {
      toast.error(error.message)
      setToken('')
    },
    onSuccess: (message) => {
      toast.success(message)
      navigate('/auth/login')
    },
  })

  const handleComplete = (value: ConfirmToken['token']) => mutation.mutate({ token: value })

  return (
    <AuthCard
      title="Confirma tu Cuenta"
      subtitle={
        <>
          Ingresa el código que recibiste <span className="font-bold text-fuchsia-400">por email</span>
        </>
      }
      footer={
        <Link to="/auth/request-code" className="hover:text-white">
          ¿No te llegó el código o expiró? Solicita uno nuevo
        </Link>
      }
    >
      <p className="mb-6 text-center text-lg font-bold text-gray-700">Código de 6 dígitos</p>
      <PinInput
        value={token}
        onChange={setToken}
        onComplete={handleComplete}
        disabled={mutation.isPending}
      />
    </AuthCard>
  )
}
