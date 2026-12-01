import express from "express";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import cors from "cors";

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
import authRoutes from "./routes/authRoutes.js";

import errorMiddleware from "./middleware/errorMiddleware.js";
import { csrfProtection, getAllowedOrigins } from "./middleware/csrfMiddleware.js";

const app = express();

// Trust proxy for accurate rate limiting and secure cookies behind Render/Vercel/Nginx
app.set("trust proxy", 1);

// Security HTTP headers
app.use(helmet());

// Strict CORS allowlist (never wildcard with credentials)
app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin) {
                return callback(null, true);
            }
            const allowedOrigins = getAllowedOrigins();
            if (allowedOrigins.has(origin)) {
                return callback(null, true);
            }
            return callback(new Error("CORS origin not allowed"));
        },
        credentials: true,
        exposedHeaders: ["X-CSRF-Token"]
    })
);

// Body Parsers
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Cookie Parser
app.use(cookieParser());

// CSRF & Origin Validation for cookie-authenticated mutations
app.use(csrfProtection);

// Health Check Route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "ClinicOS Backend is running!"
    });
});

// Authentication Routes
app.use("/api/v1/auth", authRoutes);

// Portal Routes
app.use("/api/v1/doctor", doctorRoutes);
app.use("/api/v1/receptionists", receptionistRoutes);
app.use("/api/v1/receptionist", receptionistLoginRoutes);
app.use("/api/v1/patients", patientRoutes);
app.use("/api/v1/patient", patientRoutes);

// Domain Routes
app.use("/api/v1/appointments", appointmentRoutes);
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
