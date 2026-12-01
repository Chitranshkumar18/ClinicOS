
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";

import errorMiddleware from "./middleware/errorMiddleware.js";

const app = express();

// CORS Configuration
app.use(
    cors({
        origin: process.env.CLIENT_URL || "http://localhost:5173",
        credentials: true
    })
);

// Body Parsers
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Cookie Parser
app.use(cookieParser());

// Health Check Route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "ClinicOS Backend is running!"
    });
});

// API routes will be mounted here

// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// Central Error Handler
app.use(errorMiddleware);

export default app;
