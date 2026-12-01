
import { Router } from "express";

import {
    getDoctorProfile,
    updateDoctorProfile,
    getClinicDetails,
    updateClinicDetails
} from "../controllers/doctorController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = Router();

// All routes require Doctor authentication
router.use(authMiddleware);
router.use(roleMiddleware("Doctor"));

// Doctor Profile
router.get("/profile", getDoctorProfile);
router.patch("/profile", updateDoctorProfile);

// Clinic Details
router.get("/clinic", getClinicDetails);
router.patch("/clinic", updateClinicDetails);

export default router;
