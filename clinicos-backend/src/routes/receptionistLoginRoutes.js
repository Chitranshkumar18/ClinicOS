import { Router } from "express";

import {
    loginReceptionist
} from "../controllers/receptionistLoginController.js";

import { loginLimiter } from "../middleware/rateLimitMiddleware.js";

const router = Router();

// Receptionist Login
router.post(
    "/login",
    loginLimiter,
    loginReceptionist
);

export default router;