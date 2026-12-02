import { apiFetch } from './client'
import type { User } from '../types/task'

export function fetchUsers() {
  return apiFetch<User[]>('/users')
}
