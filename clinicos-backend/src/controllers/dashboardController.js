
import mongoose from "mongoose";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

import Appointment from "../models/Appointment.js";
import Queue from "../models/Queue.js";
import Billing from "../models/Billing.js";
import Prescription from "../models/Prescription.js";

// Helper: Today's date range
const getTodayRange = () => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setDate(end.getDate() + 1);

    return { start, end };
};

// Doctor Dashboard
const getDoctorDashboard = asyncHandler(async (req, res) => {
    if (req.user.role !== "Doctor") {
        throw new ApiError(403, "Doctor access required");
    }

    const doctorId = req.user.userId;
    const clinicId = req.user.clinicId;

    const { start, end } = getTodayRange();

    const todayAppointments = await Appointment.countDocuments({
        doctorId,
        appointmentDate: { $gte: start, $lt: end }
    });

    const totalPatients = await Appointment.distinct("patientId", {
        clinicId
    });

    const completedConsultations = await Appointment.countDocuments({
        doctorId,
        appointmentDate: { $gte: start, $lt: end },
        status: "Completed"
    });

    const waitingPatients = await Queue.countDocuments({
        doctorId,
        queueDate: { $gte: start, $lt: end },
        status: "Waiting"
    });

    const upcomingAppointments = await Appointment.find({
        doctorId,
        appointmentDate: { $gte: start },
        status: { $nin: ["Completed", "Cancelled"] }
    })
        .populate("patientId", "name phone")
        .sort({ appointmentDate: 1, appointmentTime: 1 })
        .limit(10);

    const revenueResult = await Billing.aggregate([
        {
            $match: {
                clinicId: new mongoose.Types.ObjectId(req.user.clinicId),
                createdAt: { $gte: start, $lt: end }
            }
        },
        {
            $group: {
                _id: null,
                totalRevenue: { $sum: "$paidAmount" }
            }
        }
    ]);

    const dailyRevenue = revenueResult[0]?.totalRevenue || 0;

    res.status(200).json(
        new ApiResponse(
            200,
            {
                todayAppointments,
                totalPatients: totalPatients.length,
                completedConsultations,
                waitingPatients,
                upcomingAppointments,
                dailyRevenue
            },
            "Doctor dashboard fetched successfully"
        )
    );
});

// Receptionist Dashboard
const getReceptionistDashboard = asyncHandler(async (req, res) => {
    if (req.user.role !== "Receptionist") {
        throw new ApiError(403, "Receptionist access required");
    }

    const clinicId = req.user.clinicId;
    const { start, end } = getTodayRange();

    const todayAppointments = await Appointment.countDocuments({
        clinicId,
        appointmentDate: { $gte: start, $lt: end }
    });

    const waitingPatients = await Queue.countDocuments({
        clinicId,
        queueDate: { $gte: start, $lt: end },
        status: "Waiting"
    });

    const completedAppointments = await Appointment.countDocuments({
        clinicId,
        appointmentDate: { $gte: start, $lt: end },
        status: "Completed"
    });

    const upcomingAppointments = await Appointment.find({
        clinicId,
        appointmentDate: { $gte: start },
        status: { $nin: ["Completed", "Cancelled"] }
    })
        .populate("patientId", "name phone")
        .populate("doctorId", "name specialization")
        .sort({ appointmentDate: 1, appointmentTime: 1 })
        .limit(10);

    res.status(200).json(
        new ApiResponse(
            200,
            {
                todayAppointments,
                waitingPatients,
                completedAppointments,
                upcomingAppointments
            },
            "Receptionist dashboard fetched successfully"
        )
    );
});

// Patient Dashboard
const getPatientDashboard = asyncHandler(async (req, res) => {
    if (req.user.role !== "Patient") {
        throw new ApiError(403, "Patient access required");
    }

    const patientId = req.user.userId;
    const { start } = getTodayRange();

    const totalAppointments = await Appointment.countDocuments({
        patientId
    });

    const upcomingAppointments = await Appointment.find({
        patientId,
        appointmentDate: { $gte: start },
        status: { $nin: ["Completed", "Cancelled"] }
    })
        .populate("doctorId", "name specialization")
        .populate("clinicId", "name address")
        .sort({ appointmentDate: 1, appointmentTime: 1 })
        .limit(5);

    const totalPrescriptions = await Prescription.countDocuments({
        patientId
    });

    const activeQueue = await Queue.find({
        patientId,
        status: { $in: ["Waiting", "InProgress"] }
    })
        .populate("doctorId", "name specialization")
        .populate("clinicId", "name")
        .sort({ queueDate: -1 })
        .limit(5);

    res.status(200).json(
        new ApiResponse(
            200,
            {
                totalAppointments,
                upcomingAppointments,
                totalPrescriptions,
                activeQueue
            },
            "Patient dashboard fetched successfully"
        )
    );
});

export {
    getDoctorDashboard,
    getReceptionistDashboard,
    getPatientDashboard
};
