
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

import MedicalRecord from "../models/MedicalRecord.js";
import Patient from "../models/Patient.js";

// Create Medical Record
const createMedicalRecord = asyncHandler(async (req, res) => {
    const {
        patientId,
        appointmentId,
        diagnosis,
        symptoms,
        notes,
        allergies,
        medicalHistory,
        followUpDate
    } = req.body;

    const patient = await Patient.findById(patientId);

    if (!patient) {
        throw new ApiError(404, "Patient not found");
    }

    const medicalRecord = await MedicalRecord.create({
        clinicId: req.user.clinicId,
        doctorId: req.user.userId,
        patientId,
        appointmentId,
        diagnosis,
        symptoms,
        notes,
        allergies,
        medicalHistory,
        followUpDate
    });

    res.status(201).json(
        new ApiResponse(
            201,
            medicalRecord,
            "Medical record created successfully"
        )
    );
});

// Get Patient Medical History
const getPatientMedicalHistory = asyncHandler(async (req, res) => {
    const { patientId } = req.params;

    const medicalRecords = await MedicalRecord.find({
        patientId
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

// Get Single Medical Record
const getMedicalRecordById = asyncHandler(async (req, res) => {
    const medicalRecord = await MedicalRecord.findById(
        req.params.recordId
    )
        .populate("doctorId", "name specialization")
        .populate("patientId", "name phone")
        .populate("clinicId", "name");

    if (!medicalRecord) {
        throw new ApiError(404, "Medical record not found");
    }

    res.status(200).json(
        new ApiResponse(
            200,
            medicalRecord,
            "Medical record fetched successfully"
        )
    );
});

// Update Medical Record
const updateMedicalRecord = asyncHandler(async (req, res) => {
    const allowedFields = [
        "diagnosis",
        "symptoms",
        "notes",
        "allergies",
        "medicalHistory",
        "followUpDate"
    ];

    const updates = {};

    for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
            updates[field] = req.body[field];
        }
    }

    if (Object.keys(updates).length === 0) {
        throw new ApiError(400, "No valid fields provided");
    }

    const medicalRecord = await MedicalRecord.findOneAndUpdate(
        {
            _id: req.params.recordId,
            doctorId: req.user.userId,
            clinicId: req.user.clinicId
        },
        { $set: updates },
        {
            new: true,
            runValidators: true
        }
    );

    if (!medicalRecord) {
        throw new ApiError(404, "Medical record not found or access denied");
    }

    res.status(200).json(
        new ApiResponse(
            200,
            medicalRecord,
            "Medical record updated successfully"
        )
    );
});

export {
    createMedicalRecord,
    getPatientMedicalHistory,
    getMedicalRecordById,
    updateMedicalRecord
};
