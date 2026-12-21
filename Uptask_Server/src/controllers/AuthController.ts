import { Request, Response } from "express";
import { Types } from "mongoose";
import User from "../models/User";
import Token from "../models/Token";
import { checkPassword, hashPassword } from "../utils/auth";
import { generateToken } from "../utils/token";
import { generateJWT } from "../utils/jwt";
import { AuthEmail } from "../emails/AuthEmail";

const createUserToken = async (userId: Types.ObjectId) => {
    await Token.deleteMany({ user: userId });
    const token = new Token({ token: generateToken(), user: userId });
    await token.save();
    return token;
};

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
            await user.save();

            const token = await createUserToken(user._id as Types.ObjectId);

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

    static login = async (req: Request, res: Response) => {
        try {
            const { email, password } = req.body;

            const user = await User.findOne({ email: email.toLowerCase().trim() });
            if (!user) {
                res.status(404).json({ error: 'Usuario no encontrado' });
                return;
            }

            if (!user.confirmed) {
                const token = await createUserToken(user._id as Types.ObjectId);
                await AuthEmail.sendConfirmationEmail({
                    email: user.email,
                    name: user.name,
                    token: token.token
                });
                res.status(401).json({ error: 'La cuenta no ha sido confirmada, te enviamos un nuevo código a tu email' });
                return;
            }

            const isPasswordCorrect = await checkPassword(password, user.password);
            if (!isPasswordCorrect) {
                res.status(401).json({ error: 'Password incorrecto' });
                return;
            }

            const jwt = generateJWT({ id: user._id as Types.ObjectId });

            res.status(200).json({ message: 'Sesión iniciada correctamente', token: jwt });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error al iniciar sesión' });
        }
    };

    static requestConfirmationCode = async (req: Request, res: Response) => {
        try {
            const { email } = req.body;

            const user = await User.findOne({ email: email.toLowerCase().trim() });
            if (!user) {
                res.status(404).json({ error: 'El usuario no está registrado' });
                return;
            }

            if (user.confirmed) {
                res.status(403).json({ error: 'El usuario ya está confirmado' });
                return;
            }

            const token = await createUserToken(user._id as Types.ObjectId);

            await AuthEmail.sendConfirmationEmail({
                email: user.email,
                name: user.name,
                token: token.token
            });

            res.status(200).json({ message: 'Se envió un nuevo código a tu email' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error al enviar el código' });
        }
    };

    static forgotPassword = async (req: Request, res: Response) => {
        try {
            const { email } = req.body;

            const user = await User.findOne({ email: email.toLowerCase().trim() });
            if (!user) {
                res.status(404).json({ error: 'El usuario no está registrado' });
                return;
            }

            const token = await createUserToken(user._id as Types.ObjectId);

            await AuthEmail.sendPasswordResetToken({
                email: user.email,
                name: user.name,
                token: token.token
            });

            res.status(200).json({ message: 'Revisa tu email para restablecer tu password' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error al solicitar el cambio de password' });
        }
    };

    static validateToken = async (req: Request, res: Response) => {
        try {
            const { token } = req.body;

            const tokenExists = await Token.findOne({ token });
            if (!tokenExists) {
                res.status(404).json({ error: 'Token no válido o expirado' });
                return;
            }

            res.status(200).json({ message: 'Token válido, define tu nuevo password' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error al validar el token' });
        }
    };

    static updatePasswordWithToken = async (req: Request, res: Response) => {
        try {
            const { token } = req.params;
            const { password } = req.body;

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

            user.password = await hashPassword(password);

            await Promise.all([user.save(), tokenExists.deleteOne()]);

            res.status(200).json({ message: 'El password se actualizó correctamente' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error al actualizar el password' });
        }
    };

    static user = async (req: Request, res: Response) => {
        res.json(req.user);
    };

    static updateProfile = async (req: Request, res: Response) => {
        try {
            const name = req.body.name.trim();
            const email = req.body.email.toLowerCase().trim();

            const emailInUse = await User.findOne({ email, _id: { $ne: req.user!._id } });
            if (emailInUse) {
                res.status(409).json({ error: 'Ese email ya está registrado' });
                return;
            }

            await User.updateOne({ _id: req.user!._id }, { name, email });

            res.status(200).json({ message: 'Perfil actualizado correctamente' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error al actualizar el perfil' });
        }
    };

    static updateCurrentUserPassword = async (req: Request, res: Response) => {
        try {
            const { current_password, password } = req.body;

            const user = await User.findById(req.user!._id);
            if (!user) {
                res.status(404).json({ error: 'Usuario no encontrado' });
                return;
            }

            const isPasswordCorrect = await checkPassword(current_password, user.password);
            if (!isPasswordCorrect) {
                res.status(401).json({ error: 'El password actual es incorrecto' });
                return;
            }

            user.password = await hashPassword(password);
            await user.save();

            res.status(200).json({ message: 'Password actualizado correctamente' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error al actualizar el password' });
        }
    };
}
