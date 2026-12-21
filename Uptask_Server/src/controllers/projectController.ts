import { Request, Response } from "express";
import Project from "../models/Project";
import Task from "../models/Task";
import Note from "../models/Note";
import { hasAccess, isManager } from "../utils/project";

export class ProjectController {

    static createProject = async (req: Request, res: Response) => {
        try {
            const project = new Project(req.body);
            project.manager = req.user!._id;
            await project.save();

            res.status(201).json({ message: 'Proyecto creado correctamente', project });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error creating the project' });
        }
    };

    static getAllProjects = async (req: Request, res: Response) => {
        try {
            const projects = await Project.find({
                $or: [
                    { manager: req.user!._id },
                    { team: req.user!._id }
                ]
            }).populate('tasks');

            res.status(200).json(projects);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error getting the projects' });
        }
    };

    static getProjectById = async (req: Request, res: Response) => {
        try {
            const { id } = req.params;
            const project = await Project.findById(id).populate('tasks');

            if (!project) {
                res.status(404).json({ error: 'Project not found' });
                return;
            }

            if (!hasAccess(project, req.user!._id)) {
                res.status(403).json({ error: 'No tienes acceso a este proyecto' });
                return;
            }

            res.status(200).json(project);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error getting the project' });
        }
    };

    static updateProject = async (req: Request, res: Response) => {
        try {
            const { id } = req.params;
            const project = await Project.findById(id);

            if (!project) {
                res.status(404).json({ error: 'Project not found' });
                return;
            }

            if (!isManager(project, req.user!._id)) {
                res.status(403).json({ error: 'Solo el manager puede editar el proyecto' });
                return;
            }

            project.projectName = req.body.projectName;
            project.clientName  = req.body.clientName;
            project.description = req.body.description;
            await project.save();

            res.status(200).json({ message: 'Proyecto actualizado correctamente', project });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error updating the project' });
        }
    };

    static deleteProject = async (req: Request, res: Response) => {
        try {
            const { id } = req.params;
            const project = await Project.findById(id);

            if (!project) {
                res.status(404).json({ error: 'Project not found' });
                return;
            }

            if (!isManager(project, req.user!._id)) {
                res.status(403).json({ error: 'Solo el manager puede eliminar el proyecto' });
                return;
            }

            await Promise.all([
                Note.deleteMany({ task: { $in: project.tasks.map(String) } }),
                Task.deleteMany({ project: project._id }),
                project.deleteOne()
            ]);

            res.status(200).json({ message: 'Proyecto eliminado correctamente' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error deleting the project' });
        }
    };
}
