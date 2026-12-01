import { Router } from "express";

import {
    generateReceptionistCode,
    getReceptionistCodeStatus,
    revokeReceptionistCode
} from "../controllers/receptionistAccessController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = Router();

router.use(authMiddleware);
router.use(roleMiddleware("Doctor"));

// Generate 6-digit receptionist code
router.post("/generate", generateReceptionistCode);

// Check code status
router.get("/status", getReceptionistCodeStatus);

// Revoke code
router.patch("/revoke", revokeReceptionistCode);

export default router;