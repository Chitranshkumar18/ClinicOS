import crypto from "crypto";

import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

import ReceptionistAccessCode from "../models/ReceptionistAccessCode.js";
import Doctor from "../models/Doctor.js";
import { recordAuditLog } from "../services/auditService.js";

// Generate Receptionist Access Code (valid for 5 days, rotates old codes)
const generateReceptionistCode = asyncHandler(async (req, res) => {
    if (req.user.role !== "Doctor") {
        throw new ApiError(403, "Only doctors can generate access codes");
    }

    const doctor = await Doctor.findById(req.user.userId);

    if (!doctor || !doctor.isActive || doctor.accountStatus !== "active") {
        throw new ApiError(403, "Doctor account is inactive or not found");
    }

    // Revoke all previous unrevoked active codes for this clinic/doctor upon rotation
    await ReceptionistAccessCode.updateMany(
        {
            clinicId: doctor.clinicId,
            revokedAt: null,
            expiresAt: { $gt: new Date() }
        },
        {
            $set: { revokedAt: new Date() }
        }
    );

    // Generate cryptographically secure 6-digit numeric code
    const code = crypto.randomInt(100000, 1000000).toString();

    // Store only SHA-256 hash
    const codeHash = crypto
        .createHash("sha256")
        .update(code)
        .digest("hex");

    const expiresAt = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);

    const createdCode = await ReceptionistAccessCode.create({
        clinicId: doctor.clinicId,
        doctorId: doctor._id,
        codeHash,
        expiresAt,
        isUsed: false
    });

    await recordAuditLog({
        clinicId: doctor.clinicId,
        actorId: doctor._id,
        actorRole: "Doctor",
        action: "RECEPTIONIST_CODE_GENERATED",
        resourceType: "ReceptionistAccessCode",
        resourceId: createdCode._id,
        req
    });

    res.status(201).json(
        new ApiResponse(
            201,
            {
                code,
                expiresAt,
                daysRemaining: 5
            },
            "Receptionist access code generated successfully"
        )
    );
});

// Get Current Access Code Status
const getReceptionistCodeStatus = asyncHandler(async (req, res) => {
    if (req.user.role !== "Doctor") {
        throw new ApiError(403, "Only doctors can view access code status");
    }

    const code = await ReceptionistAccessCode.findOne({
        clinicId: req.user.clinicId,
        revokedAt: null,
        expiresAt: { $gt: new Date() }
    }).sort({ createdAt: -1 });

    const daysRemaining = code
        ? Math.max(0, Math.ceil((code.expiresAt.getTime() - Date.now()) / (24 * 60 * 60 * 1000)))
        : 0;

    res.status(200).json(
        new ApiResponse(
            200,
            {
                hasActiveCode: Boolean(code),
                expiresAt: code?.expiresAt || null,
                daysRemaining,
                usageCount: code?.usageCount || 0
            },
            "Access code status fetched successfully"
        )
    );
});

// Revoke Active Access Code
const revokeReceptionistCode = asyncHandler(async (req, res) => {
    if (req.user.role !== "Doctor") {
        throw new ApiError(403, "Only doctors can revoke access codes");
    }

    const code = await ReceptionistAccessCode.findOneAndUpdate(
        {
            clinicId: req.user.clinicId,
            revokedAt: null,
            expiresAt: { $gt: new Date() }
        },
        {
            $set: { revokedAt: new Date() }
        },
        { new: true }
    );

    if (!code) {
        throw new ApiError(404, "No active access code found");
    }

    await recordAuditLog({
        clinicId: req.user.clinicId,
        actorId: req.user.userId,
        actorRole: "Doctor",
        action: "RECEPTIONIST_CODE_REVOKED",
        resourceType: "ReceptionistAccessCode",
        resourceId: code._id,
        req
    });

    res.status(200).json(
        new ApiResponse(
            200,
            null,
            "Receptionist access code revoked successfully"
        )
    );
});

export {
    generateReceptionistCode,
    getReceptionistCodeStatus,
    revokeReceptionistCode
};
