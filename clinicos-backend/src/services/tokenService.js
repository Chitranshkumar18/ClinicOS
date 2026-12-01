import crypto from "crypto";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import UserSession from "../models/UserSession.js";

import {
    generateAccessToken,
    generateRefreshToken,
    verifyRefreshToken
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

    const sessionObjectId = new mongoose.Types.ObjectId();

    const refreshToken = generateRefreshToken({
        ...userPayload,
        sid: sessionObjectId.toString(),
        tokenFamily,
        jti: crypto.randomUUID()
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
        sid: session._id.toString(),
        jti: crypto.randomUUID()
    });

    return {
        accessToken,
        refreshToken,
        session
    };
};

// Revoke entire token family (e.g., upon reuse detection)
const revokeTokenFamily = async (tokenFamily) => {
    if (!tokenFamily) return;
    await UserSession.updateMany(
        { tokenFamily, revokedAt: null },
        { $set: { revokedAt: new Date() } }
    );
};

// Rotate refresh token with atomic CAS and reuse detection
const rotateRefreshToken = async (oldRefreshToken) => {
    let decoded;

    try {
        decoded = verifyRefreshToken(oldRefreshToken);
    } catch {
        throw new ApiError(401, "Invalid or expired refresh token");
    }

    if (!decoded.sid || !decoded.userId || !decoded.role) {
        throw new ApiError(401, "Invalid refresh token payload");
    }

    const oldTokenHash = hashToken(oldRefreshToken);

    const session = await UserSession.findById(decoded.sid)
        .select("+refreshTokenHash +replacedByTokenHash");

    if (!session) {
        throw new ApiError(401, "Session not found");
    }

    if (decoded.tokenFamily !== session.tokenFamily) {
        await revokeTokenFamily(session.tokenFamily);
        throw new ApiError(401, "Invalid token family");
    }

    if (session.revokedAt || session.expiresAt <= new Date()) {
        // If someone presents a token on an already revoked session, ensure whole family is revoked
        await revokeTokenFamily(session.tokenFamily);
        throw new ApiError(401, "Session has expired or been revoked");
    }

    // Detect reuse of an already rotated refresh token
    if (session.refreshTokenHash !== oldTokenHash) {
        await revokeTokenFamily(session.tokenFamily);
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
        tokenFamily: session.tokenFamily,
        jti: crypto.randomUUID()
    });

    const newDecoded = jwt.decode(newRefreshToken);
    const newTokenHash = hashToken(newRefreshToken);

    // Atomic compare-and-swap prevents concurrent refresh requests from rotating the same token twice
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
                replacedByTokenHash: newTokenHash,
                replacedAt: new Date(),
                expiresAt: new Date(newDecoded.exp * 1000)
            }
        },
        { new: true }
    );

    if (!updatedSession) {
        await revokeTokenFamily(session.tokenFamily);
        throw new ApiError(
            401,
            "Refresh token reuse detected. Please login again."
        );
    }

    const accessToken = generateAccessToken({
        userId: decoded.userId,
        role: decoded.role,
        clinicId: decoded.clinicId || null,
        sid: session._id.toString(),
        jti: crypto.randomUUID()
    });

    return {
        accessToken,
        refreshToken: newRefreshToken,
        session: updatedSession,
        decoded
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

// Revoke all sessions for a user
const revokeAllUserSessions = async (userId, userRole = null) => {
    const filter = { userId, revokedAt: null };
    if (userRole) {
        filter.userRole = userRole;
    }

    const result = await UserSession.updateMany(filter, {
        $set: { revokedAt: new Date() }
    });

    return result.modifiedCount || 0;
};

export {
    createSession,
    rotateRefreshToken,
    revokeSession,
    revokeAllUserSessions,
    revokeTokenFamily,
    hashToken
};
