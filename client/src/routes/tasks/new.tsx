import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { TaskForm } from '../../components/TaskForm'
import { addTask } from '../../hooks/useTasks'

export const Route = createFileRoute('/tasks/new')({
  component: NewTaskPage,
})

function NewTaskPage() {
  const navigate = useNavigate()

  return (
    <div className="stack">
      <h2>New Task</h2>
      <TaskForm
        submitText="Create"
        onSubmit={async (values) => {
          await addTask(values)
          navigate({ to: '/tasks' })
        }}
        onCancel={() => navigate({ to: '/tasks' })}
      />
    </div>
  )
}
