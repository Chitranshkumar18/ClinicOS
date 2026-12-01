
import { Router } from "express";

import {
    bookAppointment,
    getPatientAppointments,
    getDoctorAppointments,
    getAppointmentById,
    rescheduleAppointment,
    cancelAppointment
} from "../controllers/appointmentController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import validateMiddleware from "../middleware/validateMiddleware.js";

import {
    bookAppointmentSchema,
    rescheduleAppointmentSchema
} from "../validators/appointmentValidator.js";

const router = Router();

// Authentication required for all appointment routes
router.use(authMiddleware);

// Book Appointment - Patient
router.post(
    "/",
    roleMiddleware("Patient"),
    validateMiddleware(bookAppointmentSchema),
    bookAppointment
);

// Get Patient Appointments
router.get(
    "/patient",
    roleMiddleware("Patient"),
    getPatientAppointments
);

// Get Doctor Appointments
router.get(
    "/doctor",
    roleMiddleware("Doctor"),
    getDoctorAppointments
);

// Get Appointment By ID
router.get(
    "/:appointmentId",
    roleMiddleware("Doctor", "Patient"),
    getAppointmentById
);

// Reschedule Appointment - Patient
router.patch(
    "/:appointmentId/reschedule",
    roleMiddleware("Patient"),
    validateMiddleware(rescheduleAppointmentSchema),
    rescheduleAppointment
);

// Cancel Appointment - Patient
router.patch(
    "/:appointmentId/cancel",
    roleMiddleware("Patient"),
    cancelAppointment
);

export default router;
