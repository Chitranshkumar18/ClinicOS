import { Router } from "express";

import {
    registerDoctor,
    loginDoctor,
    sendOTP,
    verifyOTPHandler,
    forgotPassword,
    resetPassword,
    refreshAccessToken,
    logout,
    logoutAll,
    getMe
} from "../controllers/authController.js";
import { registerPatient, loginPatient } from "../controllers/patientController.js";
import { loginReceptionist } from "../controllers/receptionistLoginController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import validateMiddleware from "../middleware/validateMiddleware.js";
import {
    loginLimiter,
    receptionistCodeLimiter,
    otpLimiter
} from "../middleware/rateLimitMiddleware.js";

import {
    doctorRegisterSchema,
    doctorLoginSchema,
    receptionistLoginSchema,
    sendOTPSchema,
    verifyOTPSchema,
    forgotPasswordSchema,
    resetPasswordSchema
} from "../validators/authValidator.js";
import {
    patientRegisterSchema,
    patientLoginSchema
} from "../validators/patientValidator.js";

const router = Router();

// Doctor Auth
router.post("/doctor/register", validateMiddleware(doctorRegisterSchema), registerDoctor);
router.post("/doctor/login", loginLimiter, validateMiddleware(doctorLoginSchema), loginDoctor);

// Backward-compatible aliases for doctor auth
router.post("/register", validateMiddleware(doctorRegisterSchema), registerDoctor);
router.post("/login", loginLimiter, validateMiddleware(doctorLoginSchema), loginDoctor);

// Patient Auth
router.post("/patient/register", validateMiddleware(patientRegisterSchema), registerPatient);
router.post("/patient/login", loginLimiter, validateMiddleware(patientLoginSchema), loginPatient);

// Receptionist Auth (Access Code)
router.post(
    "/receptionist/login",
    receptionistCodeLimiter,
    validateMiddleware(receptionistLoginSchema),
    loginReceptionist
);

// OTP Authentication
router.post("/otp/send", otpLimiter, validateMiddleware(sendOTPSchema), sendOTP);
router.post("/otp/verify", loginLimiter, validateMiddleware(verifyOTPSchema), verifyOTPHandler);

// Password Recovery
router.post("/forgot-password", otpLimiter, validateMiddleware(forgotPasswordSchema), forgotPassword);
router.post("/reset-password", loginLimiter, validateMiddleware(resetPasswordSchema), resetPassword);

// Session Management
router.post("/refresh", refreshAccessToken);
router.post("/logout", authMiddleware, logout);
router.post("/logout-all", authMiddleware, logoutAll);
router.get("/me", authMiddleware, getMe);

export default router;
