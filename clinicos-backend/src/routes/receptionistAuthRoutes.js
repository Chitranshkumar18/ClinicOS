import { Router } from "express";

import {
    activateReceptionistAccount
} from "../controllers/receptionistAuthController.js";

const router = Router();

// Activate Receptionist Account
router.post(
    "/activate",
    activateReceptionistAccount
);

export default router;