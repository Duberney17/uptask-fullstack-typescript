import { Request, Response } from "express";
import { Types } from "mongoose";
import Task from "../models/Task";
import Note from "../models/Note";

export class TaskController {

    static createTask = async (req: Request, res: Response) => {
        try {
            const task = new Task(req.body);
            task.project = req.project._id;
            req.project.tasks.push(task._id);

            await Promise.all([task.save(), req.project.save()]);

            res.status(201).json({ message: 'Tarea creada correctamente', task });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error creating the task' });
        }
    };

    static getProjectTasks = async (req: Request, res: Response) => {
        try {
            const tasks = await Task.find({ project: req.project._id });

            res.status(200).json(tasks);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error getting the tasks' });
        }
    };

    static getTaskById = async (req: Request, res: Response) => {
        try {
            const task = await Task.findById(req.task._id)
                .populate({ path: 'completedBy.user', select: '_id name email' })
                .populate({ path: 'notes', populate: { path: 'createdBy', select: '_id name email' } });

            res.status(200).json(task);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error getting the task' });
        }
    };

    static updateTask = async (req: Request, res: Response) => {
        try {
            req.task.name        = req.body.name;
            req.task.description = req.body.description;
            await req.task.save();

            res.status(200).json({ message: 'Tarea actualizada correctamente', task: req.task });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error updating the task' });
        }
    };

    static deleteTask = async (req: Request, res: Response) => {
        try {
            req.project.tasks = req.project.tasks.filter(
                task => task.toString() !== req.task._id.toString()
            );

            await Promise.all([
                Note.deleteMany({ task: req.task._id }),
                req.task.deleteOne(),
                req.project.save()
            ]);

            res.status(200).json({ message: 'Tarea eliminada correctamente' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error deleting the task' });
        }
    };

    static updateStatus = async (req: Request, res: Response) => {
        try {
            req.task.status = req.body.status;
            req.task.completedBy.push({ user: req.user!._id as Types.ObjectId, status: req.body.status });
            await req.task.save();

            res.status(200).json({ message: 'Estado de la tarea actualizado correctamente', task: req.task });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error updating the task status' });
        }
    };
}
