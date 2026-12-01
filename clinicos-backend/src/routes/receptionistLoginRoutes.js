import { Router } from "express";

import { loginReceptionist } from "../controllers/receptionistLoginController.js";
import { getMyReceptionistProfile } from "../controllers/receptionistController.js";
import { getReceptionistDashboard } from "../controllers/dashboardController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import clinicMiddleware from "../middleware/clinicMiddleware.js";
import { receptionistCodeLimiter } from "../middleware/rateLimitMiddleware.js";

const router = Router();

// Receptionist Login
router.post("/login", receptionistCodeLimiter, loginReceptionist);

// Authenticated Receptionist Self-Service Endpoints
router.get(
    "/profile",
    authMiddleware,
    roleMiddleware("Receptionist"),
    clinicMiddleware,
    getMyReceptionistProfile
);

router.get(
    "/dashboard",
    authMiddleware,
    roleMiddleware("Receptionist"),
    clinicMiddleware,
    getReceptionistDashboard
);

export default router;
