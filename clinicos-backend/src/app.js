
import express from "express";
import doctorRoutes from "./routes/doctorRoutes.js";
import receptionistRoutes from "./routes/receptionistRoutes.js";
import patientRoutes from "./routes/patientRoutes.js";
import appointmentRoutes from "./routes/appointmentRoutes.js";
import queueRoutes from "./routes/queueRoutes.js";
import medicalRecordRoutes from "./routes/medicalRecordRoutes.js";
import prescriptionRoutes from "./routes/prescriptionRoutes.js";
import qrRoutes from "./routes/qrRoutes.js";
import labReportRoutes from "./routes/labReportRoutes.js";
import billingRoutes from "./routes/billingRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import receptionistAccessRoutes from "./routes/receptionistAccessRoutes.js";
import receptionistAuthRoutes from "./routes/receptionistAuthRoutes.js";
import receptionistLoginRoutes from "./routes/receptionistLoginRoutes.js";
import cookieParser from "cookie-parser";
import cors from "cors";

import errorMiddleware from "./middleware/errorMiddleware.js";
import authRoutes from "./routes/authRoutes.js";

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

// Authentication Routes
app.use("/api/v1/auth", authRoutes);
// Doctor Routes
app.use("/api/v1/doctor", doctorRoutes);
// Receptionist Routes
app.use("/api/v1/receptionists", receptionistRoutes);
// Patient Routes
app.use("/api/v1/patients", patientRoutes);
// Appointment Routes
app.use("/api/v1/appointments", appointmentRoutes);
// Queue Routes
app.use("/api/v1/queue", queueRoutes);
app.use("/api/v1/medical-records", medicalRecordRoutes);
app.use("/api/v1/prescriptions", prescriptionRoutes);
app.use("/api/v1/qr", qrRoutes);
app.use("/api/v1/lab-reports", labReportRoutes);
app.use("/api/v1/billing", billingRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);
app.use("/api/v1/receptionist-access", receptionistAccessRoutes);
app.use("/api/v1/receptionist-auth", receptionistAuthRoutes);
app.use("/api/v1/receptionist", receptionistLoginRoutes);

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
