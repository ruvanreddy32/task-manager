import { Link, createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import {
  changeTaskStatus,
  isOverdue,
  useDashboardStats,
  useTasksList,
  useUsers,
} from '../../hooks/useTasks'
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type TaskFilters,
  type TaskPriority,
  type TaskStatus,
} from '../../types/task'

const searchSchema = z.object({
  status: z.enum(TASK_STATUSES).optional(),
  priority: z.enum(TASK_PRIORITIES).optional(),
  assigneeId: z.string().optional(),
  search: z.string().optional(),
})

export const Route = createFileRoute('/tasks/')({
  validateSearch: (search) => searchSchema.parse(search),
  component: TasksPage,
})

function TasksPage() {
  const filters = Route.useSearch()
  const navigate = Route.useNavigate()

  const stats = useDashboardStats()
  const { data: users = [] } = useUsers()
  const { tasks, isLoading, isError } = useTasksList(filters)

  function updateFilters(next: TaskFilters) {
    navigate({ search: next, replace: true })
  }

  return (
    <div className="stack">
      <div className="stats">
        <div className="box">Total: <strong>{stats.total}</strong></div>
        <div className="box">Open: <strong>{stats.open}</strong></div>
        <div className="box">In Progress: <strong>{stats.inProgress}</strong></div>
        <div className="box">Completed: <strong>{stats.completed}</strong></div>
        <div className="box">Overdue: <strong>{stats.overdue}</strong></div>
      </div>

      <div className="filters">
        <input
          type="search"
          placeholder="Search tasks..."
          value={filters.search ?? ''}
          onChange={(e) =>
            updateFilters({ ...filters, search: e.target.value || undefined })
          }
        />

        <select
          value={filters.status ?? ''}
          onChange={(e) =>
            updateFilters({
              ...filters,
              status: (e.target.value || undefined) as TaskStatus | undefined,
            })
          }
        >
          <option value="">All Statuses</option>
          {TASK_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={filters.priority ?? ''}
          onChange={(e) =>
            updateFilters({
              ...filters,
              priority: (e.target.value || undefined) as TaskPriority | undefined,
            })
          }
        >
          <option value="">All Priorities</option>
          {TASK_PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <select
          value={filters.assigneeId ?? ''}
          onChange={(e) =>
            updateFilters({
              ...filters,
              assigneeId: e.target.value || undefined,
            })
          }
        >
          <option value="">All Assignees</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>

        {(filters.status ||
          filters.priority ||
          filters.assigneeId ||
          filters.search) && (
          <button type="button" onClick={() => updateFilters({})}>
            Clear
          </button>
        )}
      </div>

      {isLoading ? (
        <p>Loading tasks...</p>
      ) : isError ? (
        <p className="error">Failed to load tasks. Is the backend running?</p>
      ) : tasks.length === 0 ? (
        <p className="box">No tasks found.</p>
      ) : (
        <div className="board">
          {TASK_STATUSES.map((status) => {
            const columnTasks = tasks.filter((t) => t.status === status)

            return (
              <div key={status} className="column">
                <h3>
                  {status} ({columnTasks.length})
                </h3>

                {columnTasks.length === 0 ? (
                  <p className="muted">Empty</p>
                ) : (
                  columnTasks.map((task) => (
                    <div key={task.id} className="box card">
                      <Link
                        to="/tasks/$taskId"
                        params={{ taskId: task.id }}
                        className="card-title"
                      >
                        {task.title}
                      </Link>

                      <small className="muted">
                        {task.priority}
                        {task.assigneeName ? ` · ${task.assigneeName}` : ''}
                        {task.dueDate ? ` · Due ${task.dueDate}` : ''}
                        {isOverdue(task) ? ' · Overdue' : ''}
                      </small>

                      <div className="card-footer">
                        <select
                          value={task.status}
                          onChange={(e) =>
                            changeTaskStatus(
                              task.id,
                              e.target.value as TaskStatus,
                            )
                          }
                        >
                          {TASK_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>

                        <Link
                          to="/tasks/$taskId/edit"
                          params={{ taskId: task.id }}
                        >
                          Edit
                        </Link>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
