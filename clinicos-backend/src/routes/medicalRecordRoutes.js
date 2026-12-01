import { Router } from "express";

import {
    createMedicalRecord,
    getPatientMedicalHistory,
    getMedicalRecordById,
    updateMedicalRecord
} from "../controllers/medicalRecordController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import clinicMiddleware from "../middleware/clinicMiddleware.js";

const router = Router();

// Strictly Doctor-only and clinic-scoped (Receptionists cannot view/edit medical records)
router.use(authMiddleware);
router.use(roleMiddleware("Doctor"));
router.use(clinicMiddleware);

router.post("/", createMedicalRecord);
router.get("/patient/:patientId", getPatientMedicalHistory);
router.get("/:recordId", getMedicalRecordById);
router.patch("/:recordId", updateMedicalRecord);

export default router;
