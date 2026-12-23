import { beforeEach, describe, expect, it } from "vitest";
import { api, createLoggedUser, createProject, createTask, projectData } from "./helpers";

let manager: { id: string, jwt: string };
let other: { id: string, jwt: string };
let projectId: string;

beforeEach(async () => {
    manager = await createLoggedUser("Manager", "manager@test.com");
    other = await createLoggedUser("Otro", "otro@test.com");
    projectId = await createProject(manager.jwt);
});

const addToTeam = () =>
    api("post", `/api/projects/${projectId}/team`, manager.jwt).send({ id: other.id });

describe("Un usuario ajeno al proyecto", () => {
    it("no lo ve en su lista ni puede abrirlo", async () => {
        const list = await api("get", "/api/projects", other.jwt);
        expect(list.body).toHaveLength(0);

        const res = await api("get", `/api/projects/${projectId}`, other.jwt);
        expect(res.status).toBe(403);
    });

    it("no puede editarlo ni eliminarlo", async () => {
        const edit = await api("put", `/api/projects/${projectId}`, other.jwt).send(projectData);
        expect(edit.status).toBe(403);

        const del = await api("delete", `/api/projects/${projectId}`, other.jwt);
        expect(del.status).toBe(403);
    });
});

describe("Equipo", () => {
    it("el manager agrega un colaborador una sola vez", async () => {
        const found = await api("post", `/api/projects/${projectId}/team/find`, manager.jwt)
            .send({ email: "otro@test.com" });
        expect(found.status).toBe(200);

        expect((await addToTeam()).status).toBe(200);
        expect((await addToTeam()).status).toBe(409);

        const self = await api("post", `/api/projects/${projectId}/team`, manager.jwt).send({ id: manager.id });
        expect(self.status).toBe(409);
    });

    it("un colaborador no puede administrar el equipo", async () => {
        await addToTeam();
        const res = await api("get", `/api/projects/${projectId}/team`, other.jwt);
        expect(res.status).toBe(403);
    });
});

describe("Un colaborador", () => {
    it("ve el proyecto y cambia el estado de las tareas", async () => {
        const taskId = await createTask(manager.jwt, projectId);
        await addToTeam();

        const view = await api("get", `/api/projects/${projectId}`, other.jwt);
        expect(view.status).toBe(200);

        const status = await api("post", `/api/projects/${projectId}/tasks/${taskId}/status`, other.jwt)
            .send({ status: "completed" });
        expect(status.status).toBe(200);
    });

    it("no puede editar el proyecto ni crear o borrar tareas", async () => {
        const taskId = await createTask(manager.jwt, projectId);
        await addToTeam();

        const edit = await api("put", `/api/projects/${projectId}`, other.jwt).send(projectData);
        expect(edit.status).toBe(403);

        const create = await api("post", `/api/projects/${projectId}/tasks`, other.jwt)
            .send({ name: "Tarea", description: "Descripción" });
        expect(create.status).toBe(403);

        const del = await api("delete", `/api/projects/${projectId}/tasks/${taskId}`, other.jwt);
        expect(del.status).toBe(403);
    });

    it("pierde el acceso cuando el manager lo quita del equipo", async () => {
        await addToTeam();

        const removed = await api("delete", `/api/projects/${projectId}/team/${other.id}`, manager.jwt);
        expect(removed.status).toBe(200);

        const res = await api("get", `/api/projects/${projectId}`, other.jwt);
        expect(res.status).toBe(403);
    });
});
