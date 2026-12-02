export const TASK_STATUSES = [
  'Open',
  'In Progress',
  'Blocked',
  'Completed',
] as const

export const TASK_PRIORITIES = [
  'Low',
  'Medium',
  'High',
  'Critical',
] as const

export type TaskStatus = (typeof TASK_STATUSES)[number]
export type TaskPriority = (typeof TASK_PRIORITIES)[number]

export interface User {
  id: string
  name: string
  email: string
  role: string
}

export interface Task {
  id: string
  title: string
  description: string
  priority: TaskPriority
  status: TaskStatus
  assigneeId: string | null
  dueDate: string | null
  createdAt: string
  updatedAt: string
}

export interface TaskWithAssignee extends Task {
  assigneeName: string | null
}

export interface TaskActivity {
  id: string
  taskId: string
  message: string
  createdAt: string
}

export interface TaskFilters {
  status?: TaskStatus
  priority?: TaskPriority
  assigneeId?: string
  search?: string
}

export interface CreateTaskInput {
  title: string
  description: string
  priority: TaskPriority
  status?: TaskStatus
  assigneeId?: string | null
  dueDate?: string | null
}

export type UpdateTaskInput = Partial<CreateTaskInput>
