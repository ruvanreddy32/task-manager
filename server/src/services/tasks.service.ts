import { and, asc, desc, eq, ilike, or, type SQL } from 'drizzle-orm'
import { db } from '../db/index.js'
import { taskActivities, tasks, users } from '../db/schema.js'

export type TaskStatus = 'Open' | 'In Progress' | 'Blocked' | 'Completed'
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Critical'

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

function makeError(status: number, message: string) {
  const err = new Error(message) as Error & { status?: number }
  err.status = status
  return err
}

async function getUserName(userId: string): Promise<string> {
  const [user] = await db
    .select({ name: users.name })
    .from(users)
    .where(eq(users.id, userId))

  if (!user) {
    throw makeError(400, 'Selected assignee does not exist')
  }
  return user.name
}

export async function listTasks(filters: TaskFilters) {
  const conditions: SQL[] = []

  if (filters.status) conditions.push(eq(tasks.status, filters.status))
  if (filters.priority) conditions.push(eq(tasks.priority, filters.priority))
  if (filters.assigneeId) {
    conditions.push(eq(tasks.assigneeId, filters.assigneeId))
  }

  if (filters.search?.trim()) {
    const pattern = `%${filters.search.trim()}%`
    const searchCondition = or(
      ilike(tasks.title, pattern),
      ilike(tasks.description, pattern),
    )
    if (searchCondition) conditions.push(searchCondition)
  }

  return db
    .select()
    .from(tasks)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(tasks.createdAt))
}

export async function getTaskById(id: string) {
  const [task] = await db.select().from(tasks).where(eq(tasks.id, id))
  if (!task) {
    throw makeError(404, `Task ${id} not found`)
  }
  return task
}

export async function createTask(input: CreateTaskInput) {
  const assigneeName = input.assigneeId
    ? await getUserName(input.assigneeId)
    : null

  return db.transaction(async (tx) => {
    const [newTask] = await tx
      .insert(tasks)
      .values({
        title: input.title,
        description: input.description,
        priority: input.priority,
        status: input.status ?? 'Open',
        assigneeId: input.assigneeId ?? null,
        dueDate: input.dueDate ?? null,
      })
      .returning()

    const logs = [{ taskId: newTask.id, message: 'Task created' }]
    if (assigneeName) {
      logs.push({ taskId: newTask.id, message: `Assigned to ${assigneeName}` })
    }

    await tx.insert(taskActivities).values(logs)
    return newTask
  })
}

export async function updateTask(id: string, input: UpdateTaskInput) {
  const existing = await getTaskById(id)

  let nextAssigneeName: string | null = null
  if (input.assigneeId) {
    nextAssigneeName = await getUserName(input.assigneeId)
  }

  return db.transaction(async (tx) => {
    const [updated] = await tx
      .update(tasks)
      .set({
        ...input,
        updatedAt: new Date(),
      })
      .where(eq(tasks.id, id))
      .returning()

    const logs: Array<{ taskId: string; message: string }> = []

    if (input.status && input.status !== existing.status) {
      logs.push({
        taskId: id,
        message: `Status changed: ${existing.status} → ${input.status}`,
      })
    }

    if (
      input.assigneeId !== undefined &&
      input.assigneeId !== existing.assigneeId
    ) {
      logs.push({
        taskId: id,
        message: nextAssigneeName
          ? `Assigned to ${nextAssigneeName}`
          : 'Unassigned',
      })
    }

    if (logs.length > 0) {
      await tx.insert(taskActivities).values(logs)
    }

    return updated
  })
}

export async function deleteTask(id: string) {
  const [deleted] = await db
    .delete(tasks)
    .where(eq(tasks.id, id))
    .returning({ id: tasks.id })

  if (!deleted) {
    throw makeError(404, `Task ${id} not found`)
  }
}

export async function listTaskActivities(taskId: string) {
  await getTaskById(taskId)
  return db
    .select()
    .from(taskActivities)
    .where(eq(taskActivities.taskId, taskId))
    .orderBy(asc(taskActivities.createdAt))
}
