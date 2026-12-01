import { Router } from "express";

import {
    uploadLabReport,
    getPatientLabReports,
    getClinicLabReports,
    getLabReportById,
    updateLabReport,
    deleteLabReport
} from "../controllers/labReportController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import uploadMiddleware from "../middleware/uploadMiddleware.js";

const router = Router();

router.use(authMiddleware);

// Upload Lab Report — Doctor
router.post(
    "/upload",
    roleMiddleware("Doctor"),
    uploadMiddleware.single("file"),
    uploadLabReport
);

// Get Patient Lab Reports — Patient
router.get(
    "/patient",
    roleMiddleware("Patient"),
    getPatientLabReports
);

// Get Clinic Lab Reports — Doctor
router.get(
    "/clinic",
    roleMiddleware("Doctor"),
    getClinicLabReports
);

// Get Lab Report by ID — Doctor
router.get(
    "/:reportId",
    roleMiddleware("Doctor"),
    getLabReportById
);

// Update Lab Report — Doctor
router.patch(
    "/:reportId",
    roleMiddleware("Doctor"),
    updateLabReport
);

// Delete Lab Report — Doctor
router.delete(
    "/:reportId",
    roleMiddleware("Doctor"),
    deleteLabReport
);

export default router;