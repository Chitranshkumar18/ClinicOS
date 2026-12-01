
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";
import Patient from "../models/Patient.js";

// Book Appointment
const bookAppointment = asyncHandler(async (req, res) => {
    const {
        doctorId,
        appointmentDate,
        appointmentTime,
        appointmentType,
        reason
    } = req.body;

    const patientId = req.user.userId;

    const doctor = await Doctor.findById(doctorId);

    if (!doctor || !doctor.isActive) {
        throw new ApiError(404, "Doctor not found or inactive");
    }

    const patient = await Patient.findById(patientId);

    if (!patient) {
        throw new ApiError(404, "Patient not found");
    }

    const appointment = await Appointment.create({
        clinicId: doctor.clinicId,
        doctorId,
        patientId,
        appointmentDate,
        appointmentTime,
        appointmentType,
        reason
    });

    await Patient.updateOne(
        { _id: patientId },
        { $addToSet: { clinicIds: doctor.clinicId } }
    );

    res.status(201).json(
        new ApiResponse(201, appointment, "Appointment booked successfully")
    );
});

// Get Patient Appointments
const getPatientAppointments = asyncHandler(async (req, res) => {
    const appointments = await Appointment.find({
        patientId: req.user.userId
    })
        .populate("doctorId", "name specialization")
        .populate("clinicId", "name address")
        .sort({ appointmentDate: -1 });

    res.status(200).json(
        new ApiResponse(200, appointments, "Patient appointments fetched successfully")
    );
});

// Get Doctor Appointments
const getDoctorAppointments = asyncHandler(async (req, res) => {
    const appointments = await Appointment.find({
        doctorId: req.user.userId,
        clinicId: req.clinicId
    })
        .populate("patientId", "name phone")
        .sort({ appointmentDate: 1, appointmentTime: 1 });

    res.status(200).json(
        new ApiResponse(200, appointments, "Doctor appointments fetched successfully")
    );
});

// Get Clinic Appointments (Doctor or Receptionist with manageAppointments)
const getClinicAppointments = asyncHandler(async (req, res) => {
    const appointments = await Appointment.find({
        clinicId: req.clinicId
    })
        .populate("patientId", "name phone")
        .populate("doctorId", "name specialization")
        .sort({ appointmentDate: 1, appointmentTime: 1 });

    res.status(200).json(
        new ApiResponse(200, appointments, "Clinic appointments fetched successfully")
    );
});

// Get Appointment By ID
const getAppointmentById = asyncHandler(async (req, res) => {
    const appointment = await Appointment.findById(req.params.appointmentId)
        .populate("doctorId", "name specialization")
        .populate("patientId", "name phone")
        .populate("clinicId", "name address");

    if (!appointment) {
        throw new ApiError(404, "Appointment not found");
    }

    const userId = req.user.userId;
    const userRole = req.user.role;

    const isAuthorized =
        (userRole === "Patient" &&
            appointment.patientId._id.toString() === userId) ||
        (["Doctor", "Receptionist"].includes(userRole) &&
            appointment.clinicId._id.toString() === req.user.clinicId);

    if (!isAuthorized) {
        throw new ApiError(403, "You are not allowed to view this appointment");
    }

    res.status(200).json(
        new ApiResponse(200, appointment, "Appointment fetched successfully")
    );
});

// Reschedule Appointment
const rescheduleAppointment = asyncHandler(async (req, res) => {
    const { appointmentDate, appointmentTime } = req.body;

    const appointment = await Appointment.findOne({
        _id: req.params.appointmentId,
        patientId: req.user.userId
    });

    if (!appointment) {
        throw new ApiError(404, "Appointment not found");
    }

    if (["Completed", "Cancelled"].includes(appointment.status)) {
        throw new ApiError(400, "This appointment cannot be rescheduled");
    }

    appointment.appointmentDate = appointmentDate;
    appointment.appointmentTime = appointmentTime;

    await appointment.save();

    res.status(200).json(
        new ApiResponse(200, appointment, "Appointment rescheduled successfully")
    );
});

// Cancel Appointment
const cancelAppointment = asyncHandler(async (req, res) => {
    const appointment = await Appointment.findOne({
        _id: req.params.appointmentId,
        patientId: req.user.userId
    });

    if (!appointment) {
        throw new ApiError(404, "Appointment not found");
    }

    if (["Completed", "Cancelled"].includes(appointment.status)) {
        throw new ApiError(400, "This appointment cannot be cancelled");
    }

    appointment.status = "Cancelled";

    await appointment.save();

    res.status(200).json(
        new ApiResponse(200, appointment, "Appointment cancelled successfully")
    );
});

export {
    bookAppointment,
    getPatientAppointments,
    getDoctorAppointments,
    getClinicAppointments,
    getAppointmentById,
    rescheduleAppointment,
    cancelAppointment
};
