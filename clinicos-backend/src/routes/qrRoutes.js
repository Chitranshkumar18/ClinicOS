import { Router } from "express";

import {
    generatePatientQR,
    scanPatientQR,
    getPatientHistoryByQR,
    revokePatientQR
} from "../controllers/qrController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = Router();

router.use(authMiddleware);

// Generate QR — Patient
router.post(
    "/generate",
    roleMiddleware("Patient"),
    generatePatientQR
);

// Scan QR — Doctor or Receptionist
router.post(
    "/scan",
    roleMiddleware("Doctor", "Receptionist"),
    scanPatientQR
);

// Get patient history using QR — Doctor only
router.get(
    "/history/:qrToken",
    roleMiddleware("Doctor"),
    getPatientHistoryByQR
);

// Revoke QR — Patient
router.patch(
    "/revoke",
    roleMiddleware("Patient"),
    revokePatientQR
);

export default router;