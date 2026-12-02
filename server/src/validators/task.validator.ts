import { z } from 'zod'

export const taskStatusSchema = z.enum([
  'Open',
  'In Progress',
  'Blocked',
  'Completed',
])

export const taskPrioritySchema = z.enum([
  'Low',
  'Medium',
  'High',
  'Critical',
])

export const idParamSchema = z.object({
  id: z.string().uuid('Invalid ID format'),
})

export const createTaskSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(120),
  description: z.string().trim().min(1, 'Description is required').max(1000),
  priority: taskPrioritySchema,
  status: taskStatusSchema.optional(),
  assigneeId: z.string().uuid().nullable().optional(),
  dueDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Due date must be YYYY-MM-DD')
    .nullable()
    .optional(),
})

export const updateTaskSchema = createTaskSchema.partial()

export const taskFilterSchema = z.object({
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  assigneeId: z.string().uuid().optional(),
  search: z.string().optional(),
})
