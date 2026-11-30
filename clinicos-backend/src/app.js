import express from "express";

const app = express();

// Middleware
app.use(express.json());

// Health check route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "ClinicOS Backend is running!"
    });
});

export default app;