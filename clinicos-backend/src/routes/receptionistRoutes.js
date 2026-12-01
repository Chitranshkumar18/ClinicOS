
import { Router } from "express";

import {
    getReceptionists,
    getReceptionistById,
    updateReceptionist,
    deactivateReceptionist
} from "../controllers/receptionistController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = Router();

// Authentication and role protection
router.use(authMiddleware);
router.use(roleMiddleware("Doctor"));

// Get all receptionists
router.get("/", getReceptionists);

// Get receptionist by ID
router.get("/:receptionistId", getReceptionistById);

// Update receptionist
router.patch("/:receptionistId", updateReceptionist);

// Deactivate receptionist
router.patch("/:receptionistId/deactivate", deactivateReceptionist);

export default router;
