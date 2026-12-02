import type { Request, Response } from 'express'
import { ZodError } from 'zod'
import * as taskService from '../services/tasks.service.js'
import {
  createTaskSchema,
  idParamSchema,
  taskFilterSchema,
  updateTaskSchema,
} from '../validators/task.validator.js'

function sendError(res: Response, err: unknown) {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: {
        message: 'Validation failed',
        details: err.flatten().fieldErrors,
      },
    })
    return
  }

  const status = (err as { status?: number })?.status ?? 500
  const message = err instanceof Error ? err.message : 'Internal server error'
  res.status(status).json({ error: { message } })
}

export async function getTasks(req: Request, res: Response) {
  try {
    const filters = taskFilterSchema.parse(req.query)
    const tasks = await taskService.listTasks(filters)
    res.json(tasks)
  } catch (err) {
    sendError(res, err)
  }
}

export async function createTask(req: Request, res: Response) {
  try {
    const data = createTaskSchema.parse(req.body)
    const task = await taskService.createTask(data)
    res.status(201).json(task)
  } catch (err) {
    sendError(res, err)
  }
}

export async function getTaskById(req: Request, res: Response) {
  try {
    const { id } = idParamSchema.parse(req.params)
    const task = await taskService.getTaskById(id)
    res.json(task)
  } catch (err) {
    sendError(res, err)
  }
}

export async function updateTask(req: Request, res: Response) {
  try {
    const { id } = idParamSchema.parse(req.params)
    const data = updateTaskSchema.parse(req.body)
    const task = await taskService.updateTask(id, data)
    res.json(task)
  } catch (err) {
    sendError(res, err)
  }
}

export async function deleteTask(req: Request, res: Response) {
  try {
    const { id } = idParamSchema.parse(req.params)
    await taskService.deleteTask(id)
    res.status(204).send()
  } catch (err) {
    sendError(res, err)
  }
}

export async function getTaskActivities(req: Request, res: Response) {
  try {
    const { id } = idParamSchema.parse(req.params)
    const activities = await taskService.listTaskActivities(id)
    res.json(activities)
  } catch (err) {
    sendError(res, err)
  }
}
