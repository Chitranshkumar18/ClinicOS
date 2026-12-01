
import { Router } from "express";

import {
    registerDoctor,
    loginDoctor,
    refreshAccessToken,
    logoutDoctor
} from "../controllers/authController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import validateMiddleware from "../middleware/validateMiddleware.js";

import {
    doctorRegisterSchema,
    doctorLoginSchema
} from "../validators/authValidator.js";

import { loginLimiter } from "../middleware/rateLimitMiddleware.js";

const router = Router();

// Doctor Registration
router.post(
    "/register",
    validateMiddleware(doctorRegisterSchema),
    registerDoctor
);

// Doctor Login
router.post(
    "/login",
    loginLimiter,
    validateMiddleware(doctorLoginSchema),
    loginDoctor
);

// Refresh Access Token
router.post(
    "/refresh",
    refreshAccessToken
);

// Doctor Logout
router.post(
    "/logout",
    authMiddleware,
    logoutDoctor
);

export default router;
