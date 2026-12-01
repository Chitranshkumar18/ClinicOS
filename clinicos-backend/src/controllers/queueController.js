
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

import Queue from "../models/Queue.js";
import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";

// Get Today's Queue for Doctor
const getDoctorQueue = asyncHandler(async (req, res) => {
    const doctorId = req.user.userId;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const queue = await Queue.find({
        doctorId,
        queueDate: {
            $gte: today,
            $lt: tomorrow
        }
    })
        .populate("patientId", "name phone")
        .populate("appointmentId", "appointmentTime status")
        .sort({ tokenNumber: 1 });

    res.status(200).json(
        new ApiResponse(200, queue, "Doctor queue fetched successfully")
    );
});

// Get Patient's Queue Token
const getPatientQueue = asyncHandler(async (req, res) => {
    const queue = await Queue.find({
        patientId: req.user.userId,
        status: { $in: ["Waiting", "InProgress"] }
    })
        .populate("doctorId", "name specialization")
        .populate("clinicId", "name address")
        .sort({ queueDate: -1 });

    res.status(200).json(
        new ApiResponse(200, queue, "Patient queue fetched successfully")
    );
});

// Get Current Token
const getCurrentToken = asyncHandler(async (req, res) => {
    const { doctorId } = req.params;

    const doctor = await Doctor.findById(doctorId).select("clinicId");
    if (!doctor) {
        throw new ApiError(404, "Doctor not found");
    }

    if (
        ["Doctor", "Receptionist"].includes(req.user.role) &&
        doctor.clinicId.toString() !== req.user.clinicId
    ) {
        throw new ApiError(403, "Cross-clinic queue access is forbidden");
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const currentQueue = await Queue.findOne({
        doctorId,
        clinicId: doctor.clinicId,
        queueDate: { $gte: today, $lt: tomorrow },
        status: "In Consultation"
    })
        .populate("patientId", "name");

    res.status(200).json(
        new ApiResponse(
            200,
            currentQueue,
            "Current token fetched successfully"
        )
    );
});

// Update Queue Status
const updateQueueStatus = asyncHandler(async (req, res) => {
    const { status } = req.body;

    const allowedStatuses = [
        "Waiting",
        "InProgress",
        "Completed",
        "Skipped",
        "Cancelled"
    ];

    if (!allowedStatuses.includes(status)) {
        throw new ApiError(400, "Invalid queue status");
    }

    const queue = await Queue.findById(req.params.queueId);

    if (!queue) {
        throw new ApiError(404, "Queue entry not found");
    }

    if (queue.doctorId.toString() !== req.user.userId) {
        throw new ApiError(403, "You cannot update this queue");
    }

    queue.status = status;

    await queue.save();

    res.status(200).json(
        new ApiResponse(200, queue, "Queue status updated successfully")
    );
});

// Get Waiting Count
const getWaitingCount = asyncHandler(async (req, res) => {
    const doctorId = req.user.userId;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const waitingCount = await Queue.countDocuments({
        doctorId,
        queueDate: { $gte: today, $lt: tomorrow },
        status: "Waiting"
    });

    res.status(200).json(
        new ApiResponse(
            200,
            { waitingCount },
            "Waiting count fetched successfully"
        )
    );
});

export {
    getDoctorQueue,
    getPatientQueue,
    getCurrentToken,
    updateQueueStatus,
    getWaitingCount
};
