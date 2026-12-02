import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import { tasksRouter } from './routes/tasks.router.js'
import { usersRouter } from './routes/users.router.js'

const app = express()
const port = Number(process.env.PORT) || 4000

app.use(cors())
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

app.use('/api/users', usersRouter)
app.use('/api/tasks', tasksRouter)

app.use((_req, res) => {
  res.status(404).json({ error: { message: 'Route not found' } })
})

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`)
})
