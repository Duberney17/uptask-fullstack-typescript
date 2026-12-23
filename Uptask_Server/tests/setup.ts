import { afterAll, afterEach, beforeAll, vi } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

process.env.FRONTEND_URL = "http://localhost:5173";
process.env.JWT_SECRET = "secreto-solo-para-pruebas";

vi.mock("../src/emails/AuthEmail", () => ({
    AuthEmail: {
        sendConfirmationEmail: vi.fn(),
        sendPasswordResetToken: vi.fn()
    }
}));

let mongo: MongoMemoryServer;

beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    process.env.DATABASE_URL = mongo.getUri();
    await mongoose.connect(process.env.DATABASE_URL);
});

afterEach(async () => {
    const collections = await mongoose.connection.db!.collections();
    await Promise.all(collections.map((collection) => collection.deleteMany({})));
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
});
