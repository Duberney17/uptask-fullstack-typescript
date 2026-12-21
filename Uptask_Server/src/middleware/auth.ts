import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import User, { IUser } from "../models/User";

declare global {
    namespace Express {
        interface Request {
            user?: IUser
        }
    }
}

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
    const bearer = req.headers.authorization;

    if (!bearer || !bearer.startsWith('Bearer ')) {
        res.status(401).json({ error: 'No autorizado' });
        return;
    }

    const token = bearer.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (typeof decoded !== 'object' || !decoded.id) {
            res.status(401).json({ error: 'Token no válido' });
            return;
        }

        const user = await User.findById(decoded.id).select('_id name email');

        if (!user) {
            res.status(401).json({ error: 'Token no válido' });
            return;
        }

        req.user = user;
        next();
    } catch (error) {
        res.status(401).json({ error: 'Token no válido o expirado' });
    }
};
