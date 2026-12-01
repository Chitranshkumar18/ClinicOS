
import Joi from "joi";

// Patient Registration Validation
export const patientRegisterSchema = Joi.object({
    name: Joi.string()
        .trim()
        .min(2)
        .max(100)
        .required(),

    email: Joi.string()
        .trim()
        .email()
        .lowercase()
        .allow(""),

    phone: Joi.string()
        .pattern(/^[6-9]\d{9}$/)
        .required(),

    dateOfBirth: Joi.date()
        .iso()
        .max("now")
        .optional(),

    gender: Joi.string()
        .valid("Male", "Female", "Other")
        .optional(),

    bloodGroup: Joi.string()
        .valid(
            "A+",
            "A-",
            "B+",
            "B-",
            "AB+",
            "AB-",
            "O+",
            "O-"
        )
        .optional(),

    address: Joi.object({
        street: Joi.string().trim().allow(""),
        city: Joi.string().trim().allow(""),
        state: Joi.string().trim().allow(""),
        pincode: Joi.string()
            .pattern(/^\d{6}$/)
            .allow("")
    }).optional()
});

// Patient Profile Update Validation
export const updatePatientProfileSchema = Joi.object({
    name: Joi.string()
        .trim()
        .min(2)
        .max(100),

    email: Joi.string()
        .trim()
        .email()
        .lowercase()
        .allow(""),

    phone: Joi.string()
        .pattern(/^[6-9]\d{9}$/),

    dateOfBirth: Joi.date()
        .iso()
        .max("now"),

    gender: Joi.string()
        .valid("Male", "Female", "Other"),

    bloodGroup: Joi.string()
        .valid(
            "A+",
            "A-",
            "B+",
            "B-",
            "AB+",
            "AB-",
            "O+",
            "O-"
        ),

    address: Joi.object({
        street: Joi.string().trim().allow(""),
        city: Joi.string().trim().allow(""),
        state: Joi.string().trim().allow(""),
        pincode: Joi.string()
            .pattern(/^\d{6}$/)
            .allow("")
    })
}).min(1);
