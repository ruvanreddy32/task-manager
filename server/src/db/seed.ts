import 'dotenv/config'
import { db, pool } from './index.js'
import { taskActivities, tasks, users } from './schema.js'

async function seed() {
  const existingUsers = await db.select().from(users)
  if (existingUsers.length > 0) {
    console.log('Database already seeded.')
    return
  }

  const insertedUsers = await db
    .insert(users)
    .values([
      { name: 'Rahul', email: 'rahul@team.dev', role: 'Backend Dev' },
      { name: 'Aisha', email: 'aisha@team.dev', role: 'Frontend Dev' },
      { name: 'Sam', email: 'sam@team.dev', role: 'Designer' },
      { name: 'Priya', email: 'priya@team.dev', role: 'QA Engineer' },
    ])
    .returning()

  const [rahul, aisha, sam] = insertedUsers
  const today = new Date()
  const addDays = (days: number) =>
    new Date(today.getTime() + days * 86_400_000).toISOString().slice(0, 10)

  const insertedTasks = await db
    .insert(tasks)
    .values([
      {
        title: 'Set up Drizzle migrations',
        description: 'Define schema and generate initial PostgreSQL tables.',
        priority: 'High',
        status: 'Completed',
        assigneeId: rahul.id,
        dueDate: addDays(-1),
      },
      {
        title: 'Build Kanban dashboard',
        description: 'Show summary cards, filters, and 4 status columns.',
        priority: 'Medium',
        status: 'In Progress',
        assigneeId: aisha.id,
        dueDate: addDays(3),
      },
      {
        title: 'Fix overdue badge alignment',
        description: 'Highlight overdue tasks clearly on board cards.',
        priority: 'Critical',
        status: 'Blocked',
        assigneeId: sam.id,
        dueDate: addDays(-2),
      },
      {
        title: 'Write API smoke tests',
        description: 'Verify create, edit, delete, and activity history endpoints.',
        priority: 'Low',
        status: 'Open',
        assigneeId: rahul.id,
        dueDate: addDays(5),
      },
    ])
    .returning()

  const activityRows = insertedTasks.flatMap((task) => {
    const assignee = insertedUsers.find((u) => u.id === task.assigneeId)
    const rows = [{ taskId: task.id, message: 'Task created' }]
    if (assignee) {
      rows.push({ taskId: task.id, message: `Assigned to ${assignee.name}` })
    }
    if (task.status !== 'Open') {
      rows.push({
        taskId: task.id,
        message: `Status changed: Open → ${task.status}`,
      })
    }
    return rows
  })

  await db.insert(taskActivities).values(activityRows)
  console.log('Seeded users, tasks, and activity history.')
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err)
    process.exitCode = 1
  })
  .finally(async () => {
    await pool.end()
  })
