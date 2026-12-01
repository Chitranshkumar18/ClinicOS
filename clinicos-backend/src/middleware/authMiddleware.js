
import jwt from "jsonwebtoken";

import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

import UserSession from "../models/UserSession.js";

const authMiddleware = asyncHandler(async (req, res, next) => {
    const token = req.cookies?.accessToken;

    if (!token) {
        throw new ApiError(401, "Access token is missing");
    }

    let decodedToken;

    try {
        decodedToken = jwt.verify(
            token,
            process.env.JWT_ACCESS_SECRET
        );
    } catch {
        throw new ApiError(401, "Invalid or expired access token");
    }

    // Required token payload validation
    if (
        !decodedToken.sid ||
        !decodedToken.userId ||
        !decodedToken.role
    ) {
        throw new ApiError(401, "Invalid access token payload");
    }

    // Verify session in database
    const session = await UserSession.findOne({
        _id: decodedToken.sid,
        userId: decodedToken.userId,
        userRole: decodedToken.role,
        revokedAt: null,
        expiresAt: { $gt: new Date() }
    });

    if (!session) {
        throw new ApiError(401, "Session is invalid or revoked. Please login again.");
    }

    req.user = decodedToken;
    req.session = session;

    next();
});

export default authMiddleware;
