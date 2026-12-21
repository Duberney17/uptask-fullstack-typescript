import { z } from 'zod'

export const taskStatusSchema = z.enum([
  'pending',
  'onHold',
  'inProgress',
  'underReview',
  'completed',
])

export const taskSchema = z.object({
  _id: z.string(),
  name: z.string(),
  description: z.string(),
  project: z.string(),
  status: taskStatusSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
})

export type Task = z.infer<typeof taskSchema>

export type TaskFormData = Pick<Task, 'name' | 'description'>

export const createTaskResponseSchema = z.object({
  message: z.string(),
  task: taskSchema,
})

export const deleteTaskResponseSchema = z.object({
  message: z.string(),
})

export const updateTaskResponseSchema = z.object({
  message: z.string(),
  task: taskSchema,
})

export const projectSchema = z.object({
  _id: z.string(),
  projectName: z.string(),
  clientName: z.string(),
  description: z.string(),
})

export type Project = z.infer<typeof projectSchema>

export const projectDetailsSchema = projectSchema.extend({
  tasks: z.array(taskSchema),
})

export type ProjectFormData = Pick<Project, 'projectName' | 'clientName' | 'description'>

export const dashboardProjectSchema = z.array(projectSchema)

export const createProjectResponseSchema = z.object({
  message: z.string(),
  project: projectSchema,
})

export const deleteProjectResponseSchema = z.object({
  message: z.string(),
})

export const updateProjectResponseSchema = z.object({
  message: z.string(),
  project: projectSchema,
})
