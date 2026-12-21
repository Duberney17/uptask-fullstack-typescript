import mongoose from "mongoose";
import { exit } from "node:process";

export const connectDB = async () => {
    try {
        const connection = await mongoose.connect(process.env.DATABASE_URL, {
            serverSelectionTimeoutMS: 15000,
            family: 4
        });

        console.log(`MongoDB connected: ${connection.connection.host}`);
        return connection;
    } catch (error) {
        console.error('Error connecting to MongoDB:');
        console.error(error);
        exit(1);
    }
};
