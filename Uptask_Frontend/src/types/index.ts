import { z } from 'zod'

export const authSchema = z.object({
  name: z.string(),
  email: z.string(),
  current_password: z.string(),
  password: z.string(),
  password_confirmation: z.string(),
  token: z.string(),
})

type Auth = z.infer<typeof authSchema>

export type UserLoginForm = Pick<Auth, 'email' | 'password'>
export type UserRegistrationForm = Pick<Auth, 'name' | 'email' | 'password' | 'password_confirmation'>
export type RequestConfirmationCodeForm = Pick<Auth, 'email'>
export type ForgotPasswordForm = Pick<Auth, 'email'>
export type NewPasswordForm = Pick<Auth, 'password' | 'password_confirmation'>
export type ConfirmToken = Pick<Auth, 'token'>
export type UpdateCurrentUserPasswordForm = Pick<
  Auth,
  'current_password' | 'password' | 'password_confirmation'
>

export const userSchema = z.object({
  _id: z.string(),
  name: z.string(),
  email: z.string(),
})

export type User = z.infer<typeof userSchema>

export type UserProfileForm = Pick<User, 'name' | 'email'>

export const messageResponseSchema = z.object({
  message: z.string(),
})

export const loginResponseSchema = z.object({
  message: z.string(),
  token: z.string(),
})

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

export const noteSchema = z.object({
  _id: z.string(),
  content: z.string(),
  createdBy: userSchema,
  task: z.string(),
  createdAt: z.string(),
})

export type Note = z.infer<typeof noteSchema>

export type NoteFormData = Pick<Note, 'content'>

export const taskDetailsSchema = taskSchema.extend({
  completedBy: z.array(
    z.object({
      _id: z.string(),
      user: userSchema.nullable(),
      status: taskStatusSchema,
    })
  ),
  notes: z.array(noteSchema),
})

export type TaskDetails = z.infer<typeof taskDetailsSchema>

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
  manager: z.string(),
})

export type Project = z.infer<typeof projectSchema>

export const projectDetailsSchema = projectSchema.extend({
  tasks: z.array(taskSchema),
})

export type ProjectDetails = z.infer<typeof projectDetailsSchema>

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

export const teamMembersSchema = z.array(userSchema)

export type TeamMember = User

export type TeamMemberForm = Pick<Auth, 'email'>
