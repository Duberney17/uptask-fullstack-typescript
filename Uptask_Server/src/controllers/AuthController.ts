import { Request, Response } from "express";
import User from "../models/User";
import Token from "../models/Token";
import { hashPassword } from "../utils/auth";
import { generateToken } from "../utils/token";
import { AuthEmail } from "../emails/AuthEmail";

export class AuthController {

    static createAccount = async (req: Request, res: Response) => {
        try {
            const { name, email, password } = req.body;

            const userExists = await User.findOne({ email: email.toLowerCase().trim() });
            if (userExists) {
                res.status(409).json({ error: 'El email ya está registrado' });
                return;
            }

            const user = new User({ name, email });
            user.password = await hashPassword(password);

            const token = new Token({ token: generateToken(), user: user._id });

            await Promise.all([user.save(), token.save()]);

            await AuthEmail.sendConfirmationEmail({
                email: user.email,
                name: user.name,
                token: token.token
            });

            res.status(201).json({ message: 'Cuenta creada, revisa tu email para confirmarla' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error al crear la cuenta' });
        }
    };

    static confirmAccount = async (req: Request, res: Response) => {
        try {
            const { token } = req.body;

            const tokenExists = await Token.findOne({ token });
            if (!tokenExists) {
                res.status(404).json({ error: 'Token no válido o expirado' });
                return;
            }

            const user = await User.findById(tokenExists.user);
            if (!user) {
                res.status(404).json({ error: 'Usuario no encontrado' });
                return;
            }

            user.confirmed = true;

            await Promise.all([user.save(), tokenExists.deleteOne()]);

            res.status(200).json({ message: 'Cuenta confirmada correctamente' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error al confirmar la cuenta' });
        }
    };
}
