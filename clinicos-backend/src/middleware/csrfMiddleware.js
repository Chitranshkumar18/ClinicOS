import crypto from "crypto";
import ApiError from "../utils/ApiError.js";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

const getAllowedOrigins = () => {
    const raw = [
        process.env.FRONTEND_URL || "",
        process.env.CLIENT_URL || "",
        ...(process.env.NODE_ENV !== "production"
            ? ["http://localhost:3000", "http://localhost:5173"]
            : [])
    ]
        .join(",")
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean);

    return new Set(raw);
};

const timingSafeStringMatch = (a, b) => {
    if (!a || !b) return false;
    const bufA = Buffer.from(String(a));
    const bufB = Buffer.from(String(b));
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
};

const csrfProtection = (req, res, next) => {
    if (SAFE_METHODS.has(req.method)) {
        return next();
    }

    const allowedOrigins = getAllowedOrigins();
    const origin = req.headers.origin;

    if (origin && allowedOrigins.size > 0 && !allowedOrigins.has(origin)) {
        return next(new ApiError(403, "Origin not allowed"));
    }

    const hasSessionCookie = Boolean(
        req.cookies?.accessToken || req.cookies?.refreshToken
    );

    if (!hasSessionCookie) {
        return next();
    }

    const cookieCsrf = req.cookies?.csrfToken;
    const headerCsrf = req.headers["x-csrf-token"];

    if (!cookieCsrf || !headerCsrf || !timingSafeStringMatch(cookieCsrf, headerCsrf)) {
        return next(new ApiError(403, "Invalid or missing CSRF token"));
    }

    next();
};

export { getAllowedOrigins, csrfProtection };
export default csrfProtection;
