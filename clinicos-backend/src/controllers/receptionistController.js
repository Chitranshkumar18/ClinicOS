
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

import Doctor from "../models/Doctor.js";
import Receptionist from "../models/Receptionist.js";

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

// Deactivate receptionist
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
        { $set: { isActive: false } },
        { new: true }
    ).select("-password");

    if (!receptionist) {
        throw new ApiError(404, "Receptionist not found");
    }

    res.status(200).json(
        new ApiResponse(200, receptionist, "Receptionist deactivated successfully")
    );
});

export {
    getReceptionists,
    getReceptionistById,
    updateReceptionist,
    deactivateReceptionist
};
