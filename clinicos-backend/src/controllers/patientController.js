
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

import Patient from "../models/Patient.js";

// Register Patient
const registerPatient = asyncHandler(async (req, res) => {
    const {
        name,
        email,
        phone,
        dateOfBirth,
        gender,
        bloodGroup,
        address
    } = req.body;

    const patient = await Patient.create({
        name,
        email,
        phone,
        dateOfBirth,
        gender,
        bloodGroup,
        address
    });

    res.status(201).json(
        new ApiResponse(
            201,
            {
                patientId: patient._id,
                name: patient.name,
                phone: patient.phone
            },
            "Patient registered successfully"
        )
    );
});

// Get Patient Profile
const getPatientProfile = asyncHandler(async (req, res) => {
    const patient = await Patient.findById(req.user.userId);

    if (!patient) {
        throw new ApiError(404, "Patient not found");
    }

    res.status(200).json(
        new ApiResponse(200, patient, "Patient profile fetched successfully")
    );
});

// Update Patient Profile
const updatePatientProfile = asyncHandler(async (req, res) => {
    const allowedFields = [
        "name",
        "email",
        "phone",
        "dateOfBirth",
        "gender",
        "bloodGroup",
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

    const patient = await Patient.findByIdAndUpdate(
        req.user.userId,
        { $set: updates },
        {
            new: true,
            runValidators: true
        }
    );

    if (!patient) {
        throw new ApiError(404, "Patient not found");
    }

    res.status(200).json(
        new ApiResponse(200, patient, "Patient profile updated successfully")
    );
});

export {
    registerPatient,
    getPatientProfile,
    updatePatientProfile
};
