import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

import Doctor from "../models/Doctor.js";
import Receptionist from "../models/Receptionist.js";
import { revokeAllUserSessions } from "../services/tokenService.js";
import { recordAuditLog } from "../services/auditService.js";
import { formatAuthUser, formatClinic } from "../utils/formatUser.js";

// Get current receptionist profile (for Receptionist role)
const getMyReceptionistProfile = asyncHandler(async (req, res) => {
    res.status(200).json(
        new ApiResponse(
            200,
            {
                user: formatAuthUser(req.account, "Receptionist", req.clinic),
                clinic: formatClinic(req.clinic)
            },
            "Receptionist profile fetched successfully"
        )
    );
});

// Get all receptionists of doctor's clinic
const getReceptionists = asyncHandler(async (req, res) => {
    const doctor = await Doctor.findById(req.user.userId).select("clinicId");

    if (!doctor) {
        throw new ApiError(404, "Doctor not found");
    }

    const receptionists = await Receptionist.find({
        clinicId: doctor.clinicId
    }).select("-password");

    res.status(200).json(
        new ApiResponse(200, receptionists, "Receptionists fetched successfully")
    );
});

// Get single receptionist
const getReceptionistById = asyncHandler(async (req, res) => {
    const doctor = await Doctor.findById(req.user.userId).select("clinicId");

    if (!doctor) {
        throw new ApiError(404, "Doctor not found");
    }

    const receptionist = await Receptionist.findOne({
        _id: req.params.receptionistId,
        clinicId: doctor.clinicId
    }).select("-password");

    if (!receptionist) {
        throw new ApiError(404, "Receptionist not found");
    }

    res.status(200).json(
        new ApiResponse(200, receptionist, "Receptionist fetched successfully")
    );
});

// Update receptionist details
const updateReceptionist = asyncHandler(async (req, res) => {
    const doctor = await Doctor.findById(req.user.userId).select("clinicId");

    if (!doctor) {
        throw new ApiError(404, "Doctor not found");
    }

    const allowedFields = ["name", "phone", "permissions"];
    const updates = {};

    for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
            updates[field] = req.body[field];
        }
    }

    if (Object.keys(updates).length === 0) {
        throw new ApiError(400, "No valid fields provided");
    }

    const receptionist = await Receptionist.findOneAndUpdate(
        {
            _id: req.params.receptionistId,
            clinicId: doctor.clinicId
        },
        { $set: updates },
        { new: true, runValidators: true }
    ).select("-password");

    if (!receptionist) {
        throw new ApiError(404, "Receptionist not found");
    }

    res.status(200).json(
        new ApiResponse(200, receptionist, "Receptionist updated successfully")
    );
});

// Deactivate receptionist and revoke all active sessions immediately
const deactivateReceptionist = asyncHandler(async (req, res) => {
    const doctor = await Doctor.findById(req.user.userId).select("clinicId");

    if (!doctor) {
        throw new ApiError(404, "Doctor not found");
    }

    const receptionist = await Receptionist.findOneAndUpdate(
        {
            _id: req.params.receptionistId,
            clinicId: doctor.clinicId
        },
        { $set: { isActive: false, accountStatus: "inactive" } },
        { new: true }
    ).select("-password");

    if (!receptionist) {
        throw new ApiError(404, "Receptionist not found");
    }

    await revokeAllUserSessions(receptionist._id, "Receptionist");

    await recordAuditLog({
        clinicId: doctor.clinicId,
        actorId: doctor._id,
        actorRole: "Doctor",
        action: "RECEPTIONIST_DEACTIVATED",
        resourceType: "Receptionist",
        resourceId: receptionist._id,
        req
    });

    res.status(200).json(
        new ApiResponse(200, receptionist, "Receptionist deactivated successfully")
    );
});

export {
    getMyReceptionistProfile,
    getReceptionists,
    getReceptionistById,
    updateReceptionist,
    deactivateReceptionist
};
