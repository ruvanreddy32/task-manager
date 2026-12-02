import type { Request, Response } from 'express'
import * as usersService from '../services/users.service.js'

export async function getUsers(_req: Request, res: Response) {
  try {
    const data = await usersService.listUsers()
    res.json(data)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    res.status(500).json({ error: { message } })
  }
}
