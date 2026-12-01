
import { Router } from "express";

import {
    registerPatient,
    loginPatient,
    getPatientProfile,
    updatePatientProfile
} from "../controllers/patientController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import validateMiddleware from "../middleware/validateMiddleware.js";

import {
    patientRegisterSchema,
    patientLoginSchema,
    updatePatientProfileSchema
} from "../validators/patientValidator.js";

const router = Router();

// Patient Registration (Public)
router.post(
    "/register",
    validateMiddleware(patientRegisterSchema),
    registerPatient
);

// Patient Login (Public)
router.post(
    "/login",
    validateMiddleware(patientLoginSchema),
    loginPatient
);

// Protected Patient Routes
router.use(authMiddleware);
router.use(roleMiddleware("Patient"));

// Get Patient Profile
router.get("/profile", getPatientProfile);

// Update Patient Profile
router.patch(
    "/profile",
    validateMiddleware(updatePatientProfileSchema),
    updatePatientProfile
);

export default router;
