import { Request, Response } from "express";
import User from "../models/User";
import Project from "../models/Project";
import { isManager, isTeamMember } from "../utils/project";

export class TeamController {

    static findMemberByEmail = async (req: Request, res: Response) => {
        try {
            const { email } = req.body;
            const user = await User.findOne({ email }).select('_id name email');

            if (!user) {
                res.status(404).json({ error: 'Usuario no encontrado' });
                return;
            }

            res.status(200).json(user);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error al buscar el usuario' });
        }
    };

    static getProjectTeam = async (req: Request, res: Response) => {
        try {
            const project = await Project.findById(req.project._id)
                .populate({ path: 'team', select: '_id name email' });

            res.status(200).json(project?.team ?? []);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error al obtener el equipo' });
        }
    };

    static addMemberById = async (req: Request, res: Response) => {
        try {
            const { id } = req.body;
            const user = await User.findById(id).select('_id');

            if (!user) {
                res.status(404).json({ error: 'Usuario no encontrado' });
                return;
            }

            if (isManager(req.project, user._id)) {
                res.status(409).json({ error: 'El manager ya es parte del proyecto' });
                return;
            }

            if (isTeamMember(req.project, user._id)) {
                res.status(409).json({ error: 'El usuario ya es parte del equipo' });
                return;
            }

            req.project.team.push(user._id);
            await req.project.save();

            res.status(200).json({ message: 'Colaborador agregado correctamente' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error al agregar el colaborador' });
        }
    };

    static removeMemberById = async (req: Request, res: Response) => {
        try {
            const { userID } = req.params;

            if (!isTeamMember(req.project, userID)) {
                res.status(404).json({ error: 'El usuario no es parte del equipo' });
                return;
            }

            req.project.team = req.project.team.filter(member => member?.toString() !== userID);
            await req.project.save();

            res.status(200).json({ message: 'Colaborador eliminado correctamente' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error al eliminar el colaborador' });
        }
    };
}
