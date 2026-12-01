
import Joi from "joi";

// Doctor Registration Validation
export const doctorRegisterSchema = Joi.object({
    clinicName: Joi.string().trim().min(2).max(100).required(),

    doctorName: Joi.string().trim().min(2).max(100).required(),

    email: Joi.string().trim().email().lowercase().required(),

    password: Joi.string().min(8).max(64).required(),

    medicalRegistrationNumber: Joi.string().trim().required(),

    specialization: Joi.string().trim().required(),

    phone: Joi.string()
        .pattern(/^[6-9]\d{9}$/)
        .required(),

    clinicAddress: Joi.object({
        street: Joi.string().trim().required(),
        city: Joi.string().trim().required(),
        state: Joi.string().trim().required(),
        pincode: Joi.string()
            .pattern(/^\d{6}$/)
            .required()
    }).required()
});

// Doctor Login Validation
export const doctorLoginSchema = Joi.object({
    email: Joi.string().trim().email().lowercase().required(),

    password: Joi.string().required()
});

// Send OTP Validation
export const sendOTPSchema = Joi.object({
    identifier: Joi.string().trim().required(),

    purpose: Joi.string()
        .valid("PatientLogin", "EmailVerification", "PasswordReset")
        .required()
});

// Verify OTP Validation
export const verifyOTPSchema = Joi.object({
    identifier: Joi.string().trim().required(),

    otp: Joi.string()
        .pattern(/^\d{6}$/)
        .required(),

    purpose: Joi.string()
        .valid("PatientLogin", "EmailVerification", "PasswordReset")
        .required()
});
