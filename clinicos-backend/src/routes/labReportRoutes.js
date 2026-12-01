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
import clinicMiddleware from "../middleware/clinicMiddleware.js";
import permissionMiddleware from "../middleware/permissionMiddleware.js";
import uploadMiddleware from "../middleware/uploadMiddleware.js";

const router = Router();

router.use(authMiddleware);

// Upload Lab Report — Doctor or authorized Receptionist
router.post(
    "/upload",
    roleMiddleware("Doctor", "Receptionist"),
    clinicMiddleware,
    permissionMiddleware("manageLabReports"),
    uploadMiddleware.single("file"),
    uploadLabReport
);

// Get Patient Lab Reports — Patient
router.get(
    "/patient",
    roleMiddleware("Patient"),
    getPatientLabReports
);

// Get Clinic Lab Reports — Doctor or authorized Receptionist
router.get(
    "/clinic",
    roleMiddleware("Doctor", "Receptionist"),
    clinicMiddleware,
    permissionMiddleware("manageLabReports"),
    getClinicLabReports
);

// Get Lab Report by ID — Doctor, authorized Receptionist, or Patient owner
router.get(
    "/:reportId",
    roleMiddleware("Doctor", "Receptionist", "Patient"),
    getLabReportById
);

// Update Lab Report — Doctor or authorized Receptionist
router.patch(
    "/:reportId",
    roleMiddleware("Doctor", "Receptionist"),
    clinicMiddleware,
    permissionMiddleware("manageLabReports"),
    updateLabReport
);

// Delete Lab Report — Doctor only
router.delete(
    "/:reportId",
    roleMiddleware("Doctor"),
    clinicMiddleware,
    deleteLabReport
);

export default router;
