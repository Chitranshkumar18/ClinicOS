import { Router } from "express";

import {
    bookAppointment,
    getPatientAppointments,
    getDoctorAppointments,
    getClinicAppointments,
    getAppointmentById,
    rescheduleAppointment,
    cancelAppointment
} from "../controllers/appointmentController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import clinicMiddleware from "../middleware/clinicMiddleware.js";
import permissionMiddleware from "../middleware/permissionMiddleware.js";
import validateMiddleware from "../middleware/validateMiddleware.js";

import {
    bookAppointmentSchema,
    rescheduleAppointmentSchema
} from "../validators/appointmentValidator.js";

const router = Router();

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
    clinicMiddleware,
    getDoctorAppointments
);

// Get Clinic Appointments (Doctor or Receptionist with manageAppointments)
router.get(
    "/clinic",
    roleMiddleware("Doctor", "Receptionist"),
    clinicMiddleware,
    permissionMiddleware("manageAppointments"),
    getClinicAppointments
);

// Get Appointment By ID
router.get(
    "/:appointmentId",
    roleMiddleware("Doctor", "Receptionist", "Patient"),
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
