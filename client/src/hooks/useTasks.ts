import { useQuery } from '@tanstack/react-query'
import { eq, useLiveQuery } from '@tanstack/react-db'
import { fetchTaskActivities, fetchTasks } from '../api/tasks'
import { tasksCollection, usersCollection } from '../collections/tasks'
import type {
  CreateTaskInput,
  Task,
  TaskFilters,
  TaskStatus,
  TaskWithAssignee,
  UpdateTaskInput,
  User,
} from '../types/task'

export function isOverdue(task: Task): boolean {
  if (!task.dueDate || task.status === 'Completed') return false
  const today = new Date().toISOString().slice(0, 10)
  return task.dueDate < today
}

function withAssigneeNames(tasks: Task[], users: User[]): TaskWithAssignee[] {
  const userMap = new Map(users.map((u) => [u.id, u.name]))
  return tasks.map((task) => ({
    ...task,
    assigneeName: task.assigneeId ? (userMap.get(task.assigneeId) ?? null) : null,
  }))
}

export function useUsers() {
  return useLiveQuery({
    query: (q) => q.from({ user: usersCollection }),
  })
}

export function useDashboardStats() {
  const { data: tasks = [] } = useLiveQuery({
    query: (q) => q.from({ task: tasksCollection }),
  })

  return {
    total: tasks.length,
    open: tasks.filter((t) => t.status === 'Open').length,
    inProgress: tasks.filter((t) => t.status === 'In Progress').length,
    completed: tasks.filter((t) => t.status === 'Completed').length,
    overdue: tasks.filter(isOverdue).length,
  }
}

export function useTasksList(filters: TaskFilters) {
  const hasFilters = Boolean(
    filters.status || filters.priority || filters.assigneeId || filters.search?.trim(),
  )

  const { data: users = [] } = useUsers()

  const liveQuery = useLiveQuery({
    query: (q) => q.from({ task: tasksCollection }),
  })

  // Server-side filtering when filters/search are active
  const filteredQuery = useQuery({
    queryKey: ['tasks', 'filtered', filters],
    queryFn: () => fetchTasks(filters),
    enabled: hasFilters,
  })

  const rawTasks = hasFilters ? (filteredQuery.data ?? []) : liveQuery.data

  return {
    tasks: withAssigneeNames(rawTasks, users),
    isLoading: hasFilters ? filteredQuery.isLoading : liveQuery.isLoading,
    isError: hasFilters ? filteredQuery.isError : liveQuery.isLoadingError,
  }
}

export function useTask(taskId: string) {
  const { data: users = [] } = useUsers()

  const query = useLiveQuery({
    query: (q) =>
      q
        .from({ task: tasksCollection })
        .where(({ task }) => eq(task.id, taskId))
        .findOne(),
  })

  const task = query.data ? withAssigneeNames([query.data], users)[0] : undefined

  return {
    task,
    isLoading: query.isLoading,
    isError: query.isLoadingError,
  }
}

export function useTaskActivities(taskId: string) {
  return useQuery({
    queryKey: ['activities', taskId],
    queryFn: () => fetchTaskActivities(taskId),
  })
}

export async function addTask(input: CreateTaskInput) {
  const now = new Date().toISOString()
  const tx = tasksCollection.insert({
    id: `temp-${Date.now()}`,
    title: input.title,
    description: input.description,
    priority: input.priority,
    status: input.status ?? 'Open',
    assigneeId: input.assigneeId ?? null,
    dueDate: input.dueDate ?? null,
    createdAt: now,
    updatedAt: now,
  })
  await tx.when('settled')
}

export async function editTask(id: string, updates: UpdateTaskInput) {
  const tx = tasksCollection.update(id, (draft) => {
    if (updates.title !== undefined) draft.title = updates.title
    if (updates.description !== undefined) draft.description = updates.description
    if (updates.priority !== undefined) draft.priority = updates.priority
    if (updates.status !== undefined) draft.status = updates.status
    if (updates.assigneeId !== undefined) draft.assigneeId = updates.assigneeId
    if (updates.dueDate !== undefined) draft.dueDate = updates.dueDate
    draft.updatedAt = new Date().toISOString()
  })
  await tx.when('settled')
}

export async function changeTaskStatus(id: string, status: TaskStatus) {
  await editTask(id, { status })
}

export async function removeTask(id: string) {
  const tx = tasksCollection.delete(id)
  await tx.when('settled')
}
