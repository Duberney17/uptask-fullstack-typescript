import type { Task } from '@/types'

export const statusTranslations: Record<Task['status'], string> = {
  pending: 'Pendiente',
  onHold: 'En Espera',
  inProgress: 'En Progreso',
  underReview: 'En Revisión',
  completed: 'Completado',
}

export function formatDate(isoString: string) {
  return new Intl.DateTimeFormat('es-ES', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date(isoString))
}
