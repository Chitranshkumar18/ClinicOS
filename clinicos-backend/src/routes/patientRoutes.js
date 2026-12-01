import { Router } from "express";

import {
    registerPatient,
    loginPatient,
    getPatientProfile,
    updatePatientProfile
} from "../controllers/patientController.js";
import { getPatientDashboard } from "../controllers/dashboardController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import validateMiddleware from "../middleware/validateMiddleware.js";
import { loginLimiter } from "../middleware/rateLimitMiddleware.js";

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
    loginLimiter,
    validateMiddleware(patientLoginSchema),
    loginPatient
);

// Protected Patient Routes
router.use(authMiddleware);
router.use(roleMiddleware("Patient"));

router.get("/profile", getPatientProfile);
router.patch("/profile", validateMiddleware(updatePatientProfileSchema), updatePatientProfile);
router.get("/dashboard", getPatientDashboard);

export default router;
