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

const router = Router();

router.use(authMiddleware);

// Doctor: Create Prescription
router.post(
    "/",
    roleMiddleware("Doctor"),
    createPrescription
);

// Patient: View Own Prescriptions
router.get(
    "/patient",
    roleMiddleware("Patient"),
    getPatientPrescriptions
);

// Doctor: View Prescriptions
router.get(
    "/doctor",
    roleMiddleware("Doctor"),
    getDoctorPrescriptions
);

// Doctor: View Prescription by ID
router.get(
    "/:prescriptionId",
    roleMiddleware("Doctor"),
    getPrescriptionById
);

// Doctor: Update Prescription
router.patch(
    "/:prescriptionId",
    roleMiddleware("Doctor"),
    updatePrescription
);

export default router;