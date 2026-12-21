import { Request, Response } from "express";
import Project from "../models/Project";
import Task from "../models/Task";

export class ProjectController {

    static createProject = async (req: Request, res: Response) => {
        try {
            const project = new Project(req.body);
            await project.save();

            res.status(201).json({ message: 'Proyecto creado correctamente', project });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error creating the project' });
        }
    };

    static getAllProjects = async (req: Request, res: Response) => {
        try {
            const projects = await Project.find({}).populate('tasks');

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

            await Promise.all([
                Task.deleteMany({ project: project._id }),
                project.deleteOne()
            ]);

            res.status(200).json({ message: 'Project deleted successfully' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error deleting the project' });
        }
    };
}
