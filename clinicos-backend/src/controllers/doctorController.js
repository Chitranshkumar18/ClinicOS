
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

import Doctor from "../models/Doctor.js";
import Clinic from "../models/Clinic.js";

// Get Doctor Profile
const getDoctorProfile = asyncHandler(async (req, res) => {
    const doctor = await Doctor.findById(req.user.userId)
        .select("-password");

    if (!doctor) {
        throw new ApiError(404, "Doctor not found");
    }

    res.status(200).json(
        new ApiResponse(
            200,
            doctor,
            "Doctor profile fetched successfully"
        )
    );
});

// Update Doctor Profile
const updateDoctorProfile = asyncHandler(async (req, res) => {
    const allowedFields = [
        "name",
        "specialization",
        "phone"
    ];

    const updates = {};

    for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
            updates[field] = req.body[field];
        }
    }

    if (Object.keys(updates).length === 0) {
        throw new ApiError(400, "No valid fields provided for update");
    }

    const doctor = await Doctor.findByIdAndUpdate(
        req.user.userId,
        { $set: updates },
        {
            new: true,
            runValidators: true
        }
    ).select("-password");

    if (!doctor) {
        throw new ApiError(404, "Doctor not found");
    }

    res.status(200).json(
        new ApiResponse(
            200,
            doctor,
            "Doctor profile updated successfully"
        )
    );
});

// Get Clinic Details
const getClinicDetails = asyncHandler(async (req, res) => {
    const doctor = await Doctor.findById(req.user.userId)
        .select("clinicId");

    if (!doctor) {
        throw new ApiError(404, "Doctor not found");
    }

    const clinic = await Clinic.findById(doctor.clinicId);

    if (!clinic) {
        throw new ApiError(404, "Clinic not found");
    }

    res.status(200).json(
        new ApiResponse(
            200,
            clinic,
            "Clinic details fetched successfully"
        )
    );
});

// Update Clinic Details
const updateClinicDetails = asyncHandler(async (req, res) => {
    const doctor = await Doctor.findById(req.user.userId)
        .select("clinicId");

    if (!doctor) {
        throw new ApiError(404, "Doctor not found");
    }

    const allowedFields = [
        "name",
        "phone",
        "address"
    ];

    const updates = {};

    for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
            updates[field] = req.body[field];
        }
    }

    if (Object.keys(updates).length === 0) {
        throw new ApiError(400, "No valid fields provided for update");
    }

    const clinic = await Clinic.findByIdAndUpdate(
        doctor.clinicId,
        { $set: updates },
        {
            new: true,
            runValidators: true
        }
    );

    if (!clinic) {
        throw new ApiError(404, "Clinic not found");
    }

    res.status(200).json(
        new ApiResponse(
            200,
            clinic,
            "Clinic details updated successfully"
        )
    );
});

export {
    getDoctorProfile,
    updateDoctorProfile,
    getClinicDetails,
    updateClinicDetails
};
