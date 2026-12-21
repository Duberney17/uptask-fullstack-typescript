import { Types } from "mongoose";
import { IProject } from "../models/Project";

export const isManager = (project: IProject, userId: Types.ObjectId | unknown) => {
    return project.manager?.toString() === String(userId);
};

export const isTeamMember = (project: IProject, userId: Types.ObjectId | unknown) => {
    return project.team.some(member => member?.toString() === String(userId));
};

export const hasAccess = (project: IProject, userId: Types.ObjectId | unknown) => {
    return isManager(project, userId) || isTeamMember(project, userId);
};
