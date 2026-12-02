import { QueryClient } from '@tanstack/react-query'
import { createCollection } from '@tanstack/react-db'
import { queryCollectionOptions } from '@tanstack/query-db-collection'
import {
  createTask,
  deleteTask,
  fetchTasks,
  updateTask,
} from '../api/tasks'
import { fetchUsers } from '../api/users'
import type { Task, User } from '../types/task'

// One QueryClient shared between TanStack Query and TanStack DB
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 30,
    },
  },
})

export const usersCollection = createCollection<User, string>(
  queryCollectionOptions({
    queryKey: ['users'],
    queryFn: fetchUsers,
    queryClient,
    getKey: (user) => user.id,
  }),
)

export const tasksCollection = createCollection<Task, string>(
  queryCollectionOptions({
    queryKey: ['tasks'],
    queryFn: () => fetchTasks(),
    queryClient,
    getKey: (task) => task.id,

    onInsert: async ({ transaction }) => {
      for (const m of transaction.mutations) {
        const t = m.modified
        await createTask({
          title: t.title,
          description: t.description,
          priority: t.priority,
          status: t.status,
          assigneeId: t.assigneeId,
          dueDate: t.dueDate,
        })
      }
      await queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },

    onUpdate: async ({ transaction }) => {
      for (const m of transaction.mutations) {
        const t = m.modified
        await updateTask(t.id, {
          title: t.title,
          description: t.description,
          priority: t.priority,
          status: t.status,
          assigneeId: t.assigneeId,
          dueDate: t.dueDate,
        })
        await queryClient.invalidateQueries({ queryKey: ['activities', t.id] })
      }
      await queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },

    onDelete: async ({ transaction }) => {
      for (const m of transaction.mutations) {
        await deleteTask(String(m.key))
      }
      await queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
  }),
)
