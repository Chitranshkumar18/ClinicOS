
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

import LabReport from "../models/LabReport.js";
import Patient from "../models/Patient.js";

// Upload Lab Report
const uploadLabReport = asyncHandler(async (req, res) => {
    const {
        patientId,
        doctorId,
        appointmentId,
        reportName,
        reportType,
        reportDate,
        remarks
    } = req.body;

    if (!req.file) {
        throw new ApiError(400, "Lab report file is required");
    }

    const patient = await Patient.findById(patientId);

    if (!patient) {
        throw new ApiError(404, "Patient not found");
    }

    // File storage integration will be added later.
    // Do not use a local file path as a public report URL.
    throw new ApiError(
        501,
        "Private file storage is not integrated yet. Report upload is unavailable."
    );
});

// Get Patient Lab Reports
const getPatientLabReports = asyncHandler(async (req, res) => {
    const reports = await LabReport.find({
        patientId: req.user.userId
    })
        .populate("doctorId", "name specialization")
        .populate("clinicId", "name")
        .sort({ createdAt: -1 });

    res.status(200).json(
        new ApiResponse(
            200,
            reports,
            "Patient lab reports fetched successfully"
        )
    );
});

// Get Clinic Lab Reports
const getClinicLabReports = asyncHandler(async (req, res) => {
    const reports = await LabReport.find({
        clinicId: req.user.clinicId
    })
        .populate("patientId", "name phone")
        .populate("doctorId", "name specialization")
        .sort({ createdAt: -1 });

    res.status(200).json(
        new ApiResponse(
            200,
            reports,
            "Clinic lab reports fetched successfully"
        )
    );
});

// Get Single Lab Report
const getLabReportById = asyncHandler(async (req, res) => {
    const report = await LabReport.findById(
        req.params.reportId
    )
        .populate("patientId", "name phone")
        .populate("doctorId", "name specialization")
        .populate("clinicId", "name");

    if (!report) {
        throw new ApiError(404, "Lab report not found");
    }

    const isPatientOwner =
        req.user.role === "Patient" &&
        report.patientId._id.toString() === req.user.userId;

    const isClinicMember =
        ["Doctor", "Receptionist"].includes(req.user.role) &&
        report.clinicId._id.toString() === req.user.clinicId;

    if (!isPatientOwner && !isClinicMember) {
        throw new ApiError(403, "You are not allowed to access this report");
    }

    res.status(200).json(
        new ApiResponse(
            200,
            report,
            "Lab report fetched successfully"
        )
    );
});

// Update Lab Report Details
const updateLabReport = asyncHandler(async (req, res) => {
    const allowedFields = [
        "reportName",
        "reportType",
        "reportDate",
        "remarks"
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

    const report = await LabReport.findOneAndUpdate(
        {
            _id: req.params.reportId,
            clinicId: req.user.clinicId
        },
        { $set: updates },
        {
            new: true,
            runValidators: true
        }
    );

    if (!report) {
        throw new ApiError(404, "Lab report not found");
    }

    res.status(200).json(
        new ApiResponse(
            200,
            report,
            "Lab report updated successfully"
        )
    );
});

// Delete Lab Report
const deleteLabReport = asyncHandler(async (req, res) => {
    const report = await LabReport.findOneAndDelete({
        _id: req.params.reportId,
        clinicId: req.user.clinicId
    });

    if (!report) {
        throw new ApiError(404, "Lab report not found");
    }

    res.status(200).json(
        new ApiResponse(
            200,
            null,
            "Lab report deleted successfully"
        )
    );
});

export {
    uploadLabReport,
    getPatientLabReports,
    getClinicLabReports,
    getLabReportById,
    updateLabReport,
    deleteLabReport
};
