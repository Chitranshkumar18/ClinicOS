
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

import Prescription from "../models/Prescription.js";
import Patient from "../models/Patient.js";

// Create Prescription
const createPrescription = asyncHandler(async (req, res) => {
    const {
        patientId,
        appointmentId,
        medicalRecordId,
        diagnosis,
        medicines,
        instructions,
        followUpDate
    } = req.body;

    const patient = await Patient.findById(patientId);

    if (!patient) {
        throw new ApiError(404, "Patient not found");
    }

    const prescription = await Prescription.create({
        clinicId: req.user.clinicId,
        doctorId: req.user.userId,
        patientId,
        appointmentId,
        medicalRecordId,
        diagnosis,
        medicines,
        instructions,
        followUpDate
    });

    await Patient.updateOne(
        { _id: patientId },
        { $addToSet: { clinicIds: req.clinicId || req.user.clinicId } }
    );

    res.status(201).json(
        new ApiResponse(
            201,
            prescription,
            "Prescription created successfully"
        )
    );
});

// Get Patient Prescriptions
const getPatientPrescriptions = asyncHandler(async (req, res) => {
    const prescriptions = await Prescription.find({
        patientId: req.user.userId
    })
        .populate("doctorId", "name specialization")
        .populate("clinicId", "name address")
        .sort({ createdAt: -1 });

    res.status(200).json(
        new ApiResponse(
            200,
            prescriptions,
            "Patient prescriptions fetched successfully"
        )
    );
});

// Get Prescriptions Created by Doctor
const getDoctorPrescriptions = asyncHandler(async (req, res) => {
    const prescriptions = await Prescription.find({
        doctorId: req.user.userId,
        clinicId: req.user.clinicId
    })
        .populate("patientId", "name phone")
        .sort({ createdAt: -1 });

    res.status(200).json(
        new ApiResponse(
            200,
            prescriptions,
            "Doctor prescriptions fetched successfully"
        )
    );
});

// Get Single Prescription
const getPrescriptionById = asyncHandler(async (req, res) => {
    const prescription = await Prescription.findById(
        req.params.prescriptionId
    )
        .populate("doctorId", "name specialization")
        .populate("patientId", "name phone")
        .populate("clinicId", "name address");

    if (!prescription) {
        throw new ApiError(404, "Prescription not found");
    }

    const isAuthorized =
        (req.user.role === "Doctor" &&
            prescription.clinicId._id.toString() === req.user.clinicId) ||
        (req.user.role === "Patient" &&
            prescription.patientId._id.toString() === req.user.userId);

    if (!isAuthorized) {
        throw new ApiError(403, "You are not allowed to access this prescription");
    }

    res.status(200).json(
        new ApiResponse(
            200,
            prescription,
            "Prescription fetched successfully"
        )
    );
});

// Update Prescription
const updatePrescription = asyncHandler(async (req, res) => {
    const allowedFields = [
        "diagnosis",
        "medicines",
        "instructions",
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

    const prescription = await Prescription.findOneAndUpdate(
        {
            _id: req.params.prescriptionId,
            doctorId: req.user.userId,
            clinicId: req.user.clinicId
        },
        { $set: updates },
        {
            new: true,
            runValidators: true
        }
    );

    if (!prescription) {
        throw new ApiError(404, "Prescription not found or access denied");
    }

    res.status(200).json(
        new ApiResponse(
            200,
            prescription,
            "Prescription updated successfully"
        )
    );
});

export {
    createPrescription,
    getPatientPrescriptions,
    getDoctorPrescriptions,
    getPrescriptionById,
    updatePrescription
};
