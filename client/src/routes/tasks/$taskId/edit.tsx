import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { TaskForm } from '../../../components/TaskForm'
import { editTask, useTask } from '../../../hooks/useTasks'

export const Route = createFileRoute('/tasks/$taskId/edit')({
  component: EditTaskPage,
})

function EditTaskPage() {
  const { taskId } = Route.useParams()
  const navigate = useNavigate()
  const { task, isLoading } = useTask(taskId)

  if (isLoading) return <p>Loading task...</p>
  if (!task) {
    return (
      <div className="stack">
        <p className="error">Task not found.</p>
        <Link to="/tasks">Back to Board</Link>
      </div>
    )
  }

  return (
    <div className="stack">
      <h2>Edit Task</h2>
      <TaskForm
        initialValues={{
          title: task.title,
          description: task.description,
          priority: task.priority,
          status: task.status,
          assigneeId: task.assigneeId,
          dueDate: task.dueDate,
        }}
        submitText="Save"
        onSubmit={async (values) => {
          await editTask(taskId, values)
          navigate({ to: '/tasks/$taskId', params: { taskId } })
        }}
        onCancel={() => navigate({ to: '/tasks/$taskId', params: { taskId } })}
      />
    </div>
  )
}
