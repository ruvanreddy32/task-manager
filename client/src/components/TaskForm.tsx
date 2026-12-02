import { useState, type FormEvent } from 'react'
import { z } from 'zod'
import { useUsers } from '../hooks/useTasks'
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type CreateTaskInput,
  type TaskPriority,
  type TaskStatus,
} from '../types/task'

const formSchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  description: z.string().trim().min(1, 'Description is required'),
  priority: z.enum(TASK_PRIORITIES),
  status: z.enum(TASK_STATUSES),
  assigneeId: z.string().nullable(),
  dueDate: z.string().nullable(),
})

interface TaskFormProps {
  initialValues?: Partial<CreateTaskInput>
  submitText: string
  onSubmit: (values: CreateTaskInput) => Promise<void>
  onCancel: () => void
}

export function TaskForm({
  initialValues,
  submitText,
  onSubmit,
  onCancel,
}: TaskFormProps) {
  const { data: users = [] } = useUsers()

  const [title, setTitle] = useState(initialValues?.title ?? '')
  const [description, setDescription] = useState(initialValues?.description ?? '')
  const [priority, setPriority] = useState<TaskPriority>(
    initialValues?.priority ?? 'Medium',
  )
  const [status, setStatus] = useState<TaskStatus>(
    initialValues?.status ?? 'Open',
  )
  const [assigneeId, setAssigneeId] = useState(initialValues?.assigneeId ?? '')
  const [dueDate, setDueDate] = useState(initialValues?.dueDate ?? '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')

    const parsed = formSchema.safeParse({
      title,
      description,
      priority,
      status,
      assigneeId: assigneeId || null,
      dueDate: dueDate || null,
    })

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid input')
      return
    }

    setSaving(true)
    try {
      await onSubmit(parsed.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save task')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="box stack">
      {error && <p className="error">{error}</p>}

      <label className="field">
        Title
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Task title"
        />
      </label>

      <label className="field">
        Description
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Task description"
        />
      </label>

      <div className="row">
        <label className="field">
          Priority
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
          >
            {TASK_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          Status
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as TaskStatus)}
          >
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="row">
        <label className="field">
          Assignee
          <select
            value={assigneeId}
            onChange={(e) => setAssigneeId(e.target.value)}
          >
            <option value="">Unassigned</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.role})
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          Due Date
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </label>
      </div>

      <div className="actions">
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" disabled={saving}>
          {saving ? 'Saving...' : submitText}
        </button>
      </div>
    </form>
  )
}
