import { Router } from "express";

import {
    getDoctorDashboard,
    getReceptionistDashboard,
    getPatientDashboard
} from "../controllers/dashboardController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = Router();

router.use(authMiddleware);

// Doctor Dashboard
router.get(
    "/doctor",
    roleMiddleware("Doctor"),
    getDoctorDashboard
);

// Receptionist Dashboard
router.get(
    "/receptionist",
    roleMiddleware("Receptionist"),
    getReceptionistDashboard
);

// Patient Dashboard
router.get(
    "/patient",
    roleMiddleware("Patient"),
    getPatientDashboard
);

export default router;