import request from "supertest";
import app from "../src/server";
import User from "../src/models/User";
import Token from "../src/models/Token";

type Method = "get" | "post" | "put" | "delete";

export const api = (method: Method, url: string, jwt?: string) => {
    const req = request(app)[method](url).set("Origin", process.env.FRONTEND_URL!);
    return jwt ? req.set("Authorization", `Bearer ${jwt}`) : req;
};

export const PASSWORD = "password123";

export const registerUser = (name: string, email: string) =>
    api("post", "/api/auth/create-account").send({
        name,
        email,
        password: PASSWORD,
        password_confirmation: PASSWORD
    });

export const getTokenOf = async (email: string) => {
    const user = await User.findOne({ email });
    const token = await Token.findOne({ user: user!._id });
    return token!.token;
};

export const createLoggedUser = async (name: string, email: string) => {
    await registerUser(name, email);
    await api("post", "/api/auth/confirm-account").send({ token: await getTokenOf(email) });
    const res = await api("post", "/api/auth/login").send({ email, password: PASSWORD });
    const user = await User.findOne({ email });
    return { id: user!._id.toString(), jwt: res.body.token as string };
};

export const projectData = {
    projectName: "Proyecto de prueba",
    clientName: "Cliente de prueba",
    description: "Descripción de prueba"
};

export const createProject = async (jwt: string) => {
    const res = await api("post", "/api/projects", jwt).send(projectData);
    return res.body.project._id as string;
};

export const createTask = async (jwt: string, projectId: string) => {
    const res = await api("post", `/api/projects/${projectId}/tasks`, jwt)
        .send({ name: "Tarea de prueba", description: "Descripción de la tarea" });
    return res.body.task._id as string;
};
