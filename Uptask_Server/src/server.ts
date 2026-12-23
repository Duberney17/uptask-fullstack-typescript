import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { corsConfig } from "./config/cors";
import authRouter from "./routes/authRouter";
import projectRouter from "./routes/projectRouter";

dotenv.config();

const app = express();

app.get("/health", (req, res) => {
    const connected = mongoose.connection.readyState === 1;
    res.status(connected ? 200 : 503).json({
        status: connected ? "ok" : "error",
        database: connected ? "connected" : "disconnected"
    });
});

app.use(cors(corsConfig));

app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/projects', projectRouter);

export default app;
