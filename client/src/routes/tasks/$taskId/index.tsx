import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import {
  changeTaskStatus,
  isOverdue,
  removeTask,
  useTask,
  useTaskActivities,
} from '../../../hooks/useTasks'
import { TASK_STATUSES, type TaskStatus } from '../../../types/task'

export const Route = createFileRoute('/tasks/$taskId/')({
  component: TaskDetailPage,
})

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })
}

function TaskDetailPage() {
  const { taskId } = Route.useParams()
  const navigate = useNavigate()

  const { task, isLoading, isError } = useTask(taskId)
  const activities = useTaskActivities(taskId)

  if (isLoading) return <p>Loading task...</p>
  if (isError || !task) {
    return (
      <div className="stack">
        <p className="error">Task not found.</p>
        <Link to="/tasks">Back to Board</Link>
      </div>
    )
  }

  async function handleDelete() {
    if (!window.confirm('Delete this task?')) return
    await removeTask(taskId)
    navigate({ to: '/tasks' })
  }

  return (
    <div className="stack">
      <div className="actions">
        <Link to="/tasks">← Back</Link>
        <div className="nav-links">
          <Link to="/tasks/$taskId/edit" params={{ taskId: task.id }}>
            Edit
          </Link>
          <button type="button" onClick={handleDelete}>
            Delete
          </button>
        </div>
      </div>

      <div className="box stack">
        <h2>{task.title}</h2>
        <p>{task.description}</p>
        <p className="muted">
          Priority: {task.priority} | Assignee: {task.assigneeName ?? 'Unassigned'}{' '}
          | Due: {task.dueDate ?? 'None'}
          {isOverdue(task) ? ' (Overdue)' : ''}
        </p>

        <label className="field">
          Status
          <select
            value={task.status}
            onChange={(e) =>
              changeTaskStatus(task.id, e.target.value as TaskStatus)
            }
          >
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="box stack">
        <h3>Activity History</h3>
        {activities.isLoading ? (
          <p>Loading activity...</p>
        ) : activities.isError ? (
          <p className="error">Failed to load activity.</p>
        ) : activities.data?.length ? (
          <ul className="activity-list">
            {activities.data.map((a) => (
              <li key={a.id}>
                {formatTime(a.createdAt)} - {a.message}
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">No activity yet.</p>
        )}
      </div>
    </div>
  )
}
