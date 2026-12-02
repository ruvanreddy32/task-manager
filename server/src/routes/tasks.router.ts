import { Router } from "express";
import * as taskController from "../controller/tasks.controller.js";
export const tasksRouter=Router();
tasksRouter.get("/",taskController.getTasks);
tasksRouter.post("/",taskController.createTask);
tasksRouter.get('/:id', taskController.getTaskById)
tasksRouter.patch('/:id', taskController.updateTask)
tasksRouter.delete('/:id', taskController.deleteTask)
tasksRouter.get('/:id/activities', taskController.getTaskActivities)