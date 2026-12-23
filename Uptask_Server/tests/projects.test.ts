import { beforeEach, describe, expect, it } from "vitest";
import { api, createLoggedUser, createProject, createTask, projectData } from "./helpers";

let jwt: string;

beforeEach(async () => {
    ({ jwt } = await createLoggedUser("Ana", "ana@test.com"));
});

describe("CRUD de proyectos", () => {
    it("no responde sin iniciar sesión", async () => {
        const res = await api("get", "/api/projects");
        expect(res.status).toBe(401);
    });

    it("valida los campos obligatorios", async () => {
        const res = await api("post", "/api/projects", jwt).send({ projectName: "" });
        expect(res.status).toBe(400);
        expect(res.body.errors).toHaveLength(3);
    });

    it("crea, lista, edita y elimina un proyecto", async () => {
        const created = await api("post", "/api/projects", jwt).send(projectData);
        expect(created.status).toBe(201);
        const id = created.body.project._id;

        const list = await api("get", "/api/projects", jwt);
        expect(list.body).toHaveLength(1);

        const updated = await api("put", `/api/projects/${id}`, jwt)
            .send({ ...projectData, projectName: "Nombre nuevo" });
        expect(updated.status).toBe(200);
        expect(updated.body.project.projectName).toBe("Nombre nuevo");

        const deleted = await api("delete", `/api/projects/${id}`, jwt);
        expect(deleted.status).toBe(200);

        const after = await api("get", `/api/projects/${id}`, jwt);
        expect(after.status).toBe(404);
    });

    it("responde 400 con un id inválido", async () => {
        const res = await api("get", "/api/projects/no-es-un-id", jwt);
        expect(res.status).toBe(400);
    });
});

describe("Tareas", () => {
    it("crea una tarea, cambia su estado y la elimina", async () => {
        const projectId = await createProject(jwt);
        const taskId = await createTask(jwt, projectId);

        const project = await api("get", `/api/projects/${projectId}`, jwt);
        expect(project.body.tasks).toHaveLength(1);

        const status = await api("post", `/api/projects/${projectId}/tasks/${taskId}/status`, jwt)
            .send({ status: "inProgress" });
        expect(status.status).toBe(200);
        expect(status.body.task.status).toBe("inProgress");

        const invalid = await api("post", `/api/projects/${projectId}/tasks/${taskId}/status`, jwt)
            .send({ status: "inventado" });
        expect(invalid.status).toBe(400);

        const deleted = await api("delete", `/api/projects/${projectId}/tasks/${taskId}`, jwt);
        expect(deleted.status).toBe(200);

        const after = await api("get", `/api/projects/${projectId}/tasks/${taskId}`, jwt);
        expect(after.status).toBe(404);
    });
});
