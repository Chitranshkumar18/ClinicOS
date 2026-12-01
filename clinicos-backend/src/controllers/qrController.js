
import crypto from "crypto";

import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

import Patient from "../models/Patient.js";
import MedicalRecord from "../models/MedicalRecord.js";

// Generate Patient QR Token
const generatePatientQR = asyncHandler(async (req, res) => {
    const patient = await Patient.findById(req.user.userId);

    if (!patient) {
        throw new ApiError(404, "Patient not found");
    }

    // Generate a random token
    const qrToken = crypto.randomBytes(32).toString("hex");

    // Store only its hash in database
    const qrTokenHash = crypto
        .createHash("sha256")
        .update(qrToken)
        .digest("hex");

    patient.qrTokenHash = qrTokenHash;
    patient.qrTokenExpiresAt = new Date(
        Date.now() + 5 * 60 * 1000
    );

    await patient.save();

    res.status(200).json(
        new ApiResponse(
            200,
            {
                qrToken,
                expiresIn: "5 minutes"
            },
            "Patient QR token generated successfully"
        )
    );
});

// Scan Patient QR
const scanPatientQR = asyncHandler(async (req, res) => {
    const { qrToken } = req.body;

    if (!qrToken) {
        throw new ApiError(400, "QR token is required");
    }

    const qrTokenHash = crypto
        .createHash("sha256")
        .update(qrToken)
        .digest("hex");

    const patient = await Patient.findOne({
        qrTokenHash,
        qrTokenExpiresAt: { $gt: new Date() },
        isActive: true
    }).select("-qrTokenHash -qrTokenExpiresAt");

    if (!patient) {
        throw new ApiError(401, "Invalid or expired patient QR code");
    }

    // Return only basic identity details after scanning
    res.status(200).json(
        new ApiResponse(
            200,
            {
                patientId: patient._id,
                name: patient.name,
                phone: patient.phone
            },
            "Patient QR verified successfully"
        )
    );
});

// Get Patient Medical History After Authorization (Doctor only, clinic-scoped)
const getPatientHistoryByQR = asyncHandler(async (req, res) => {
    const qrToken = req.params.qrToken;

    if (req.user.role !== "Doctor") {
        throw new ApiError(403, "Only doctors can access medical history");
    }

    if (!qrToken) {
        throw new ApiError(400, "QR token is required");
    }

    const qrTokenHash = crypto
        .createHash("sha256")
        .update(qrToken)
        .digest("hex");

    const patient = await Patient.findOne({
        qrTokenHash,
        qrTokenExpiresAt: { $gt: new Date() },
        isActive: true
    });

    if (!patient) {
        throw new ApiError(401, "Invalid or expired patient QR code");
    }

    const medicalRecords = await MedicalRecord.find({
        patientId: patient._id,
        clinicId: req.user.clinicId
    })
        .populate("doctorId", "name specialization")
        .populate("clinicId", "name")
        .sort({ createdAt: -1 });

    res.status(200).json(
        new ApiResponse(
            200,
            medicalRecords,
            "Patient medical history fetched successfully"
        )
    );
});

// Revoke Patient QR Token
const revokePatientQR = asyncHandler(async (req, res) => {
    const patient = await Patient.findById(req.user.userId);

    if (!patient) {
        throw new ApiError(404, "Patient not found");
    }

    patient.qrTokenHash = undefined;
    patient.qrTokenExpiresAt = undefined;

    await patient.save();

    res.status(200).json(
        new ApiResponse(
            200,
            null,
            "Patient QR token revoked successfully"
        )
    );
});

export {
    generatePatientQR,
    scanPatientQR,
    getPatientHistoryByQR,
    revokePatientQR
};
