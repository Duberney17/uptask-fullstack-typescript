import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import { corsConfig } from "./config/cors";
import { connectDB } from "./config/db";
import authRouter from "./routes/authRouter";
import projectRouter from "./routes/projectRouter";

dotenv.config();

connectDB();

const app = express();

app.use(cors(corsConfig));

app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/projects', projectRouter);

export default app;
