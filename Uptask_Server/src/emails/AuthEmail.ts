import { getTransporter } from "../config/nodemailer";

interface IEmail {
    email: string,
    name: string,
    token: string
};

export class AuthEmail {

    static sendConfirmationEmail = async (user: IEmail) => {
        await getTransporter().sendMail({
            from: 'UpTask <admin@uptask.com>',
            to: user.email,
            subject: 'UpTask - Confirma tu cuenta',
            text: `Hola ${user.name}, confirma tu cuenta en UpTask con el código: ${user.token}`,
            html: `
                <p>Hola <strong>${user.name}</strong>, has creado tu cuenta en UpTask. Ya casi está todo listo, solo debes confirmar tu cuenta.</p>
                <p>Visita el siguiente enlace:</p>
                <a href="${process.env.FRONTEND_URL}/auth/confirm-account">Confirmar cuenta</a>
                <p>E ingresa el código: <strong>${user.token}</strong></p>
                <p>Este código expira en 10 minutos.</p>
            `
        });
    };

    static sendPasswordResetToken = async (user: IEmail) => {
        await getTransporter().sendMail({
            from: 'UpTask <admin@uptask.com>',
            to: user.email,
            subject: 'UpTask - Restablece tu password',
            text: `Hola ${user.name}, restablece tu password en UpTask con el código: ${user.token}`,
            html: `
                <p>Hola <strong>${user.name}</strong>, has solicitado restablecer tu password.</p>
                <p>Visita el siguiente enlace:</p>
                <a href="${process.env.FRONTEND_URL}/auth/new-password">Restablecer password</a>
                <p>E ingresa el código: <strong>${user.token}</strong></p>
                <p>Este código expira en 10 minutos.</p>
            `
        });
    };
}
