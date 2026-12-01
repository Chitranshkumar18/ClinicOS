
import Joi from "joi";

// Book Appointment Validation
export const bookAppointmentSchema = Joi.object({
    doctorId: Joi.string()
        .hex()
        .length(24)
        .required(),

    appointmentDate: Joi.date()
        .iso()
        .required(),

    appointmentTime: Joi.string()
        .pattern(/^([01]\d|2[0-3]):[0-5]\d$/)
        .required(),

    appointmentType: Joi.string()
        .valid("Online", "Walk-in")
        .default("Online"),

    reason: Joi.string()
        .trim()
        .max(500)
        .allow("")
});

// Reschedule Appointment Validation
export const rescheduleAppointmentSchema = Joi.object({
    appointmentDate: Joi.date()
        .iso()
        .required(),

    appointmentTime: Joi.string()
        .pattern(/^([01]\d|2[0-3]):[0-5]\d$/)
        .required()
});
