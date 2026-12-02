import { Router } from 'express'
import * as usersController from '../controller/users.controller.js'

export const usersRouter = Router()

usersRouter.get('/', usersController.getUsers)
