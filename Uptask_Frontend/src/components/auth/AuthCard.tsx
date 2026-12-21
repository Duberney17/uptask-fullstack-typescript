import type { ReactNode } from 'react'

type AuthCardProps = {
  title: string
  subtitle: ReactNode
  children: ReactNode
  footer?: ReactNode
}

export default function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  return (
    <>
      <h1 className="text-center text-3xl sm:text-4xl font-black text-white">{title}</h1>
      <p className="mt-3 text-center text-lg sm:text-xl font-light text-gray-300">{subtitle}</p>

      <div className="mt-8 rounded-2xl bg-white p-6 sm:p-10 shadow-xl">{children}</div>

      {footer && <nav className="mt-8 flex flex-col gap-3 text-center text-gray-300">{footer}</nav>}
    </>
  )
}
