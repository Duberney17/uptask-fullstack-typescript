import { Request, Response, NextFunction } from "express";
import { isValidObjectId } from "mongoose";
import Project, { IProject } from "../models/Project";

declare global {
    namespace Express {
        interface Request {
            project: IProject
        }
    }
}

export const projectExists = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { projectID } = req.params;

        if (!isValidObjectId(projectID)) {
            res.status(400).json({ error: 'Invalid project ID' });
            return;
        }

        const project = await Project.findById(projectID);

        if (!project) {
            res.status(404).json({ error: 'Project not found' });
            return;
        }

        req.project = project;
        next();
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error validating the project' });
    }
};
