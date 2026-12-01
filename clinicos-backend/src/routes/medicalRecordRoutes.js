
import { Router } from "express";

import {
    createMedicalRecord,
    getPatientMedicalHistory,
    getMedicalRecordById,
    updateMedicalRecord
} from "../controllers/medicalRecordController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = Router();

// Authentication required
router.use(authMiddleware);
router.use(roleMiddleware("Doctor"));

// Create Medical Record
router.post("/", createMedicalRecord);

// Get Patient Medical History
router.get("/patient/:patientId", getPatientMedicalHistory);

// Get Medical Record By ID
router.get("/:recordId", getMedicalRecordById);

// Update Medical Record
router.patch("/:recordId", updateMedicalRecord);

export default router;
