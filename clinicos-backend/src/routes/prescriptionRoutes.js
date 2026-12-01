import { Router } from "express";

import {
    createPrescription,
    getPatientPrescriptions,
    getDoctorPrescriptions,
    getPrescriptionById,
    updatePrescription
} from "../controllers/prescriptionController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import clinicMiddleware from "../middleware/clinicMiddleware.js";

const router = Router();

router.use(authMiddleware);

// Doctor-only prescription creation & updates
router.post("/", roleMiddleware("Doctor"), clinicMiddleware, createPrescription);
router.get("/doctor", roleMiddleware("Doctor"), clinicMiddleware, getDoctorPrescriptions);
router.patch("/:prescriptionId", roleMiddleware("Doctor"), clinicMiddleware, updatePrescription);

// Patient: View Own Prescriptions
router.get("/patient", roleMiddleware("Patient"), getPatientPrescriptions);

// View Single Prescription (Doctor in same clinic or Patient owner; Receptionists blocked)
router.get("/:prescriptionId", roleMiddleware("Doctor", "Patient"), getPrescriptionById);

export default router;
