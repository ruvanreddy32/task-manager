import { apiFetch } from './client'
import type {
  CreateTaskInput,
  Task,
  TaskActivity,
  TaskFilters,
  UpdateTaskInput,
} from '../types/task'

export function fetchTasks(filters: TaskFilters = {}) {
  const params = new URLSearchParams()
  if (filters.status) params.set('status', filters.status)
  if (filters.priority) params.set('priority', filters.priority)
  if (filters.assigneeId) params.set('assigneeId', filters.assigneeId)
  if (filters.search?.trim()) params.set('search', filters.search.trim())

  const qs = params.toString()
  return apiFetch<Task[]>(qs ? `/tasks?${qs}` : '/tasks')
}

export function fetchTaskById(id: string) {
  return apiFetch<Task>(`/tasks/${id}`)
}

export function createTask(input: CreateTaskInput) {
  return apiFetch<Task>('/tasks', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function updateTask(id: string, input: UpdateTaskInput) {
  return apiFetch<Task>(`/tasks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  })
}

export function deleteTask(id: string) {
  return apiFetch<void>(`/tasks/${id}`, {
    method: 'DELETE',
  })
}

export function fetchTaskActivities(taskId: string) {
  return apiFetch<TaskActivity[]>(`/tasks/${taskId}/activities`)
}
