import { rateLimit, ipKeyGenerator } from "express-rate-limit";

const routeScopedKey = (req) => {
    const ip = ipKeyGenerator(req.ip || "127.0.0.1");
    return `${ip}:${req.baseUrl}${req.path}`;
};

export const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 15,
    keyGenerator: routeScopedKey,
    message: {
        success: false,
        message: "Too many login attempts. Please try again after 15 minutes."
    },
    standardHeaders: "draft-8",
    legacyHeaders: false
});

export const receptionistCodeLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 6,
    keyGenerator: routeScopedKey,
    message: {
        success: false,
        message: "Too many receptionist code attempts. Please try again after 15 minutes."
    },
    standardHeaders: "draft-8",
    legacyHeaders: false
});

export const otpLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    keyGenerator: routeScopedKey,
    message: {
        success: false,
        message: "Too many OTP requests. Please try again after 15 minutes."
    },
    standardHeaders: "draft-8",
    legacyHeaders: false
});
