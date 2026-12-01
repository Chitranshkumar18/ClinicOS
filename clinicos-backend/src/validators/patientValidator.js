import Joi from "joi";
import {
    normalizeIndianPhone,
    STRONG_PASSWORD_REGEX,
    STRONG_PASSWORD_MSG
} from "./authValidator.js";

export const patientRegisterSchema = Joi.object({
    name: Joi.string().trim().min(2).max(100).required(),

    email: Joi.string()
        .trim()
        .email()
        .lowercase()
        .allow("", null),

    phone: Joi.string().custom(normalizeIndianPhone, "Indian mobile validation").messages({
        "any.invalid": "Please provide a valid 10-digit Indian mobile number"
    }),

    mobile: Joi.string().custom(normalizeIndianPhone, "Indian mobile validation").messages({
        "any.invalid": "Please provide a valid 10-digit Indian mobile number"
    }),

    password: Joi.string()
        .pattern(STRONG_PASSWORD_REGEX)
        .required()
        .messages({
            "string.pattern.base": STRONG_PASSWORD_MSG
        }),

    confirmPassword: Joi.string().valid(Joi.ref("password")).optional().messages({
        "any.only": "Passwords do not match"
    }),

    age: Joi.number().integer().min(0).max(130).optional(),

    dateOfBirth: Joi.date().iso().max("now").optional(),

    gender: Joi.string()
        .valid("Male", "Female", "Other")
        .optional(),

    bloodGroup: Joi.string()
        .valid("A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-")
        .optional(),

    address: Joi.object({
        street: Joi.string().trim().allow(""),
        city: Joi.string().trim().allow(""),
        state: Joi.string().trim().allow(""),
        pincode: Joi.string().pattern(/^\d{6}$/).allow("")
    }).optional()
}).or("phone", "mobile");

export const updatePatientProfileSchema = Joi.object({
    name: Joi.string().trim().min(2).max(100),

    email: Joi.string()
        .trim()
        .email()
        .lowercase()
        .allow(""),

    phone: Joi.string().custom(normalizeIndianPhone, "Indian mobile validation").messages({
        "any.invalid": "Please provide a valid 10-digit Indian mobile number"
    }),

    age: Joi.number().integer().min(0).max(130),

    dateOfBirth: Joi.date().iso().max("now"),

    gender: Joi.string().valid("Male", "Female", "Other"),

    bloodGroup: Joi.string()
        .valid("A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"),

    address: Joi.object({
        street: Joi.string().trim().allow(""),
        city: Joi.string().trim().allow(""),
        state: Joi.string().trim().allow(""),
        pincode: Joi.string().pattern(/^\d{6}$/).allow("")
    })
}).min(1);

export const patientLoginSchema = Joi.object({
    identifier: Joi.string().trim(),
    email: Joi.string().trim(),
    phone: Joi.string().trim(),
    mobile: Joi.string().trim(),
    password: Joi.string().required()
}).or("identifier", "email", "phone", "mobile");
