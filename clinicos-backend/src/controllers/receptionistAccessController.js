
import crypto from "crypto";

import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

import ReceptionistAccessCode from "../models/ReceptionistAccessCode.js";
import Doctor from "../models/Doctor.js";

// Generate Receptionist Invitation Code
const generateReceptionistCode = asyncHandler(async (req, res) => {
    if (req.user.role !== "Doctor") {
        throw new ApiError(403, "Only doctors can generate invitation codes");
    }

    const doctor = await Doctor.findById(req.user.userId);

    if (!doctor || !doctor.isActive) {
        throw new ApiError(403, "Doctor account is inactive or not found");
    }

    // Revoke previous unused invitation codes
    await ReceptionistAccessCode.updateMany(
        {
            clinicId: doctor.clinicId,
            doctorId: doctor._id,
            isUsed: false,
            revokedAt: null,
            expiresAt: { $gt: new Date() }
        },
        {
            $set: { revokedAt: new Date() }
        }
    );

    // Generate a cryptographically secure 6-digit code
    const code = crypto.randomInt(100000, 1000000).toString();

    // Store only the hash
    const codeHash = crypto
        .createHash("sha256")
        .update(code)
        .digest("hex");

    const expiresAt = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);

    await ReceptionistAccessCode.create({
        clinicId: doctor.clinicId,
        doctorId: doctor._id,
        codeHash,
        expiresAt,
        isUsed: false
    });

    res.status(201).json(
        new ApiResponse(
            201,
            {
                code,
                expiresAt
            },
            "Receptionist invitation code generated successfully"
        )
    );
});

// Get Current Invitation Code Status
const getReceptionistCodeStatus = asyncHandler(async (req, res) => {
    if (req.user.role !== "Doctor") {
        throw new ApiError(403, "Only doctors can view invitation status");
    }

    const code = await ReceptionistAccessCode.findOne({
        doctorId: req.user.userId,
        clinicId: req.user.clinicId,
        isUsed: false,
        revokedAt: null,
        expiresAt: { $gt: new Date() }
    }).sort({ createdAt: -1 });

    res.status(200).json(
        new ApiResponse(
            200,
            {
                hasActiveCode: Boolean(code),
                expiresAt: code?.expiresAt || null
            },
            "Invitation code status fetched successfully"
        )
    );
});

// Revoke Active Invitation Code
const revokeReceptionistCode = asyncHandler(async (req, res) => {
    if (req.user.role !== "Doctor") {
        throw new ApiError(403, "Only doctors can revoke invitation codes");
    }

    const code = await ReceptionistAccessCode.findOneAndUpdate(
        {
            doctorId: req.user.userId,
            clinicId: req.user.clinicId,
            isUsed: false,
            revokedAt: null,
            expiresAt: { $gt: new Date() }
        },
        {
            $set: { revokedAt: new Date() }
        },
        { new: true }
    );

    if (!code) {
        throw new ApiError(404, "No active invitation code found");
    }

    res.status(200).json(
        new ApiResponse(
            200,
            null,
            "Receptionist invitation code revoked successfully"
        )
    );
});

export {
    generateReceptionistCode,
    getReceptionistCodeStatus,
    revokeReceptionistCode
};
