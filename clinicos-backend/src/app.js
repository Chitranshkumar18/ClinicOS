
import express from "express";
import errorMiddleware from "./middleware/errorMiddleware.js";

const app = express();

// Body parser
app.use(express.json());

// Test route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "ClinicOS Backend is running!"
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// Central error handler - always register last
app.use(errorMiddleware);

export default app;
