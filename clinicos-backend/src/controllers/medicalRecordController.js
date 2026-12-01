import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

import MedicalRecord from "../models/MedicalRecord.js";
import Patient from "../models/Patient.js";
import Appointment from "../models/Appointment.js";

// Create Medical Record (Doctor + clinic-isolated)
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

    if (appointmentId) {
        const appointment = await Appointment.findOne({
            _id: appointmentId,
            clinicId: req.clinicId,
            patientId
        });
        if (!appointment) {
            throw new ApiError(403, "Appointment does not belong to this clinic or patient");
        }
    }

    const medicalRecord = await MedicalRecord.create({
        clinicId: req.clinicId,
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

    await Patient.updateOne(
        { _id: patientId },
        { $addToSet: { clinicIds: req.clinicId } }
    );

    res.status(201).json(
        new ApiResponse(
            201,
            medicalRecord,
            "Medical record created successfully"
        )
    );
});

// Get Patient Medical History (strictly scoped to Doctor's authorized clinic)
const getPatientMedicalHistory = asyncHandler(async (req, res) => {
    const { patientId } = req.params;

    const patient = await Patient.findById(patientId).select("clinicIds");
    if (!patient) {
        throw new ApiError(404, "Patient not found");
    }

    const isClinicAssociated =
        (patient.clinicIds || []).some((id) => id.toString() === req.clinicId) ||
        Boolean(
            await Appointment.exists({
                patientId,
                clinicId: req.clinicId
            })
        ) ||
        Boolean(
            await MedicalRecord.exists({
                patientId,
                clinicId: req.clinicId
            })
        );

    if (!isClinicAssociated) {
        throw new ApiError(403, "Patient is not associated with your clinic");
    }

    const medicalRecords = await MedicalRecord.find({
        patientId,
        clinicId: req.clinicId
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

// Get Single Medical Record (strictly scoped to Doctor's clinic)
const getMedicalRecordById = asyncHandler(async (req, res) => {
    const medicalRecord = await MedicalRecord.findOne({
        _id: req.params.recordId,
        clinicId: req.clinicId
    })
        .populate("doctorId", "name specialization")
        .populate("patientId", "name phone")
        .populate("clinicId", "name");

    if (!medicalRecord) {
        throw new ApiError(404, "Medical record not found or access denied");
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
            clinicId: req.clinicId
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
