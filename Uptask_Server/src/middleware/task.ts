import { Request, Response, NextFunction } from "express";
import { isValidObjectId } from "mongoose";
import Task, { ITask } from "../models/Task";

declare global {
    namespace Express {
        interface Request {
            task: ITask
        }
    }
}

export const taskExists = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { taskID } = req.params;

        if (!isValidObjectId(taskID)) {
            res.status(400).json({ error: 'Invalid task ID' });
            return;
        }

        const task = await Task.findById(taskID);

        if (!task) {
            res.status(404).json({ error: 'Task not found' });
            return;
        }

        req.task = task;
        next();
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error validating the task' });
    }
};

export const taskBelongsToProject = (req: Request, res: Response, next: NextFunction) => {
    if (req.task.project.toString() !== req.project._id.toString()) {
        res.status(400).json({ error: 'The task does not belong to this project' });
        return;
    }

    next();
};
