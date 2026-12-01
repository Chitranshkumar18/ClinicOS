import { Router } from "express";

import {
    getReceptionists,
    getReceptionistById,
    updateReceptionist,
    deactivateReceptionist
} from "../controllers/receptionistController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import clinicMiddleware from "../middleware/clinicMiddleware.js";

const router = Router();

// Authentication, Doctor role, and Clinic isolation
router.use(authMiddleware);
router.use(roleMiddleware("Doctor"));
router.use(clinicMiddleware);

router.get("/", getReceptionists);
router.get("/:receptionistId", getReceptionistById);
router.patch("/:receptionistId", updateReceptionist);
router.patch("/:receptionistId/deactivate", deactivateReceptionist);

export default router;
