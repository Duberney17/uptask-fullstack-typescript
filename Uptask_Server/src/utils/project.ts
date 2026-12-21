import { Types } from "mongoose";
import { IProject } from "../models/Project";

export const isManager = (project: IProject, userId: Types.ObjectId | unknown) => {
    return project.manager?.toString() === String(userId);
};
