import crypto from "crypto";
import jwt from "jsonwebtoken";

import UserSession from "../models/UserSession.js";

import {
    generateAccessToken,
    generateRefreshToken
} from "../utils/generateToken.js";

import ApiError from "../utils/ApiError.js";

// Hash refresh token before storing it in database
const hashToken = (token) => {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
};

// Create a new login session

const createSession = async (user, req) => {
    const userId = user._id || user.userId;
    const role = user.role || user.userRole;
    const clinicId = user.clinicId || null;

    if (!userId || !role) {
        throw new ApiError(400, "Invalid user session details");
    }

    const tokenFamily = crypto.randomUUID();

    const userPayload = {
        userId: userId.toString(),
        role,
        clinicId: clinicId?.toString() || null
    };

    const sessionObjectId = new (
        await import("mongoose")
    ).default.Types.ObjectId();

    const refreshToken = generateRefreshToken({
        ...userPayload,
        sid: sessionObjectId.toString(),
        tokenFamily
    });

    const decoded = jwt.decode(refreshToken);

    const session = await UserSession.create({
        _id: sessionObjectId,
        userId,
        userRole: role,
        clinicId,
        refreshTokenHash: hashToken(refreshToken),
        tokenFamily,
        expiresAt: new Date(decoded.exp * 1000),
        userAgent: req?.headers?.["user-agent"] || null,
        ipAddress: req?.ip || null
    });

    const accessToken = generateAccessToken({
        ...userPayload,
        sid: session._id.toString()
    });

    return {
        accessToken,
        refreshToken,
        session
    };
};


// Rotate refresh token
const rotateRefreshToken = async (oldRefreshToken) => {
    let decoded;

    try {
        decoded = jwt.verify(
            oldRefreshToken,
            process.env.JWT_REFRESH_SECRET
        );
    } catch {
        throw new ApiError(401, "Invalid or expired refresh token");
    }

    if (!decoded.sid || !decoded.userId || !decoded.role) {
        throw new ApiError(401, "Invalid refresh token payload");
    }

    const oldTokenHash = hashToken(oldRefreshToken);

    const session = await UserSession.findById(decoded.sid)
        .select("+refreshTokenHash");

    if (!session) {
        throw new ApiError(401, "Session not found");
    }

    if (session.revokedAt || session.expiresAt <= new Date()) {
        throw new ApiError(401, "Session has expired or been revoked");
    }

    if (decoded.tokenFamily !== session.tokenFamily) {
    await UserSession.updateOne(
        { _id: session._id, revokedAt: null },
        { $set: { revokedAt: new Date() } }
    );

    throw new ApiError(401, "Invalid token family");
    }

    // Detect reuse of an already rotated refresh token
    if (session.refreshTokenHash !== oldTokenHash) {
        await UserSession.updateOne(
            { _id: session._id, revokedAt: null },
            { $set: { revokedAt: new Date() } }
        );

        throw new ApiError(
            401,
            "Refresh token reuse detected. Please login again."
        );
    }

    const newRefreshToken = generateRefreshToken({
        userId: decoded.userId,
        role: decoded.role,
        clinicId: decoded.clinicId || null,
        sid: session._id.toString(),
        tokenFamily: session.tokenFamily
    });

    const newDecoded = jwt.decode(newRefreshToken);

    const newTokenHash = hashToken(newRefreshToken);

    // Atomic compare-and-swap prevents two refreshes
    // from successfully rotating the same token.
    const updatedSession = await UserSession.findOneAndUpdate(
        {
            _id: session._id,
            refreshTokenHash: oldTokenHash,
            revokedAt: null,
            expiresAt: { $gt: new Date() }
        },
        {
            $set: {
                refreshTokenHash: newTokenHash,
                expiresAt: new Date(newDecoded.exp * 1000)
            }
        },
        { new: true }
    );

    if (!updatedSession) {
        await UserSession.updateOne(
            { _id: session._id, revokedAt: null },
            { $set: { revokedAt: new Date() } }
        );

        throw new ApiError(
            401,
            "Refresh token reuse detected. Please login again."
        );
    }

    const accessToken = generateAccessToken({
        userId: decoded.userId,
        role: decoded.role,
        clinicId: decoded.clinicId || null,
        sid: session._id.toString()
    });

    return {
        accessToken,
        refreshToken: newRefreshToken
    };
};

// Revoke a single session
const revokeSession = async (sessionId, userId) => {
    const session = await UserSession.findOneAndUpdate(
        {
            _id: sessionId,
            userId,
            revokedAt: null
        },
        {
            $set: { revokedAt: new Date() }
        },
        { new: true }
    );

    return session;
};

export {
    createSession,
    rotateRefreshToken,
    revokeSession
};
