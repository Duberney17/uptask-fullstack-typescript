import { describe, expect, it } from "vitest";
import User from "../src/models/User";
import { api, createLoggedUser, getTokenOf, PASSWORD, registerUser } from "./helpers";

describe("Registro y confirmación", () => {
    it("crea la cuenta y guarda el password hasheado", async () => {
        const res = await registerUser("Ana", "ana@test.com");

        expect(res.status).toBe(201);
        expect(res.body.message).toBe("Cuenta creada, revisa tu email para confirmarla");

        const user = await User.findOne({ email: "ana@test.com" });
        expect(user!.confirmed).toBe(false);
        expect(user!.password).not.toBe(PASSWORD);
        expect(user!.password.startsWith("$2")).toBe(true);
    });

    it("rechaza un password corto", async () => {
        const res = await api("post", "/api/auth/create-account").send({
            name: "Ana",
            email: "ana@test.com",
            password: "123",
            password_confirmation: "123"
        });

        expect(res.status).toBe(400);
        expect(res.body.errors[0].msg).toBe("El password debe tener al menos 8 caracteres");
    });

    it("no deja registrar dos veces el mismo email", async () => {
        await registerUser("Ana", "ana@test.com");
        const res = await registerUser("Otra Ana", "ana@test.com");

        expect(res.status).toBe(409);
        expect(res.body.error).toBe("El email ya está registrado");
    });

    it("confirma la cuenta con el token y no deja reusarlo", async () => {
        await registerUser("Ana", "ana@test.com");
        const token = await getTokenOf("ana@test.com");

        const fake = await api("post", "/api/auth/confirm-account").send({ token: "000000" });
        expect(fake.status).toBe(404);

        const ok = await api("post", "/api/auth/confirm-account").send({ token });
        expect(ok.status).toBe(200);

        const reuse = await api("post", "/api/auth/confirm-account").send({ token });
        expect(reuse.status).toBe(404);

        const user = await User.findOne({ email: "ana@test.com" });
        expect(user!.confirmed).toBe(true);
    });
});

describe("Login", () => {
    it("no deja entrar si la cuenta no está confirmada", async () => {
        await registerUser("Ana", "ana@test.com");
        const res = await api("post", "/api/auth/login").send({ email: "ana@test.com", password: PASSWORD });

        expect(res.status).toBe(401);
    });

    it("rechaza un password incorrecto", async () => {
        await createLoggedUser("Ana", "ana@test.com");
        const res = await api("post", "/api/auth/login").send({ email: "ana@test.com", password: "incorrecto" });

        expect(res.status).toBe(401);
        expect(res.body.error).toBe("Password incorrecto");
    });

    it("devuelve un JWT que sirve para pedir el usuario", async () => {
        const { jwt } = await createLoggedUser("Ana", "ana@test.com");
        expect(jwt).toBeTypeOf("string");

        const res = await api("get", "/api/auth/user", jwt);
        expect(res.status).toBe(200);
        expect(res.body.email).toBe("ana@test.com");
        expect(res.body.password).toBeUndefined();
    });

    it("rechaza las peticiones sin token o con un token falso", async () => {
        const noToken = await api("get", "/api/auth/user");
        expect(noToken.status).toBe(401);

        const fake = await api("get", "/api/auth/user", "token.falso.123");
        expect(fake.status).toBe(401);
    });
});

describe("Olvidé mi password", () => {
    it("cambia el password con el token y el viejo deja de servir", async () => {
        await createLoggedUser("Ana", "ana@test.com");

        const forgot = await api("post", "/api/auth/forgot-password").send({ email: "ana@test.com" });
        expect(forgot.status).toBe(200);

        const token = await getTokenOf("ana@test.com");
        const valid = await api("post", "/api/auth/validate-token").send({ token });
        expect(valid.status).toBe(200);

        const update = await api("post", `/api/auth/update-password/${token}`)
            .send({ password: "nuevopass123", password_confirmation: "nuevopass123" });
        expect(update.status).toBe(200);

        const oldLogin = await api("post", "/api/auth/login").send({ email: "ana@test.com", password: PASSWORD });
        expect(oldLogin.status).toBe(401);

        const newLogin = await api("post", "/api/auth/login").send({ email: "ana@test.com", password: "nuevopass123" });
        expect(newLogin.status).toBe(200);
    });
});
