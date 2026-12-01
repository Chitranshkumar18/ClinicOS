
import { Router } from "express";

import {
    getDoctorQueue,
    getPatientQueue,
    getCurrentToken,
    updateQueueStatus,
    getWaitingCount
} from "../controllers/queueController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = Router();

// Authentication required
router.use(authMiddleware);

// Doctor Queue
router.get(
    "/doctor",
    roleMiddleware("Doctor"),
    getDoctorQueue
);

// Patient Queue
router.get(
    "/patient",
    roleMiddleware("Patient"),
    getPatientQueue
);

// Current Token
router.get(
    "/current/:doctorId",
    roleMiddleware("Doctor", "Patient"),
    getCurrentToken
);

// Waiting Patients Count
router.get(
    "/waiting-count",
    roleMiddleware("Doctor"),
    getWaitingCount
);

// Update Queue Status
router.patch(
    "/:queueId/status",
    roleMiddleware("Doctor"),
    updateQueueStatus
);

export default router;
