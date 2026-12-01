import Joi from "joi";

const STRONG_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,64}$/;
const STRONG_PASSWORD_MSG =
    "Password must be 8-64 characters and include uppercase, lowercase, number, and special character";

const normalizeIndianPhone = (value, helpers) => {
    const cleaned = String(value || "").replace(/[\s-]/g, "");
    const match = cleaned.match(/^(?:\+91|91)?([6-9]\d{9})$/);
    if (!match) {
        return helpers.error("any.invalid");
    }
    return match[1];
};

// Doctor Registration Validation (supports both structured clinicAddress and string clinicAddress, phone/mobile, medicalRegistrationNumber/regNo)
export const doctorRegisterSchema = Joi.object({
    clinicName: Joi.string().trim().min(2).max(120).required(),
    doctorName: Joi.string().trim().min(2).max(100).required(),
    email: Joi.string().trim().email().lowercase().required(),
    password: Joi.string().pattern(STRONG_PASSWORD_REGEX).required().messages({
        "string.pattern.base": STRONG_PASSWORD_MSG
    }),
    confirmPassword: Joi.string().valid(Joi.ref("password")).optional().messages({
        "any.only": "Passwords do not match"
    }),
    medicalRegistrationNumber: Joi.string().trim().min(3).max(60),
    regNo: Joi.string().trim().min(3).max(60),
    specialization: Joi.string().trim().min(2).max(100).required(),
    phone: Joi.string().custom(normalizeIndianPhone, "Indian mobile validation").messages({
        "any.invalid": "Please provide a valid 10-digit Indian mobile number"
    }),
    mobile: Joi.string().custom(normalizeIndianPhone, "Indian mobile validation").messages({
        "any.invalid": "Please provide a valid 10-digit Indian mobile number"
    }),
    clinicAddress: Joi.alternatives()
        .try(
            Joi.string().trim().min(5).max(300),
            Joi.object({
                street: Joi.string().trim().required(),
                city: Joi.string().trim().allow("").default(""),
                state: Joi.string().trim().allow("").default(""),
                pincode: Joi.string().pattern(/^\d{6}$/).allow("").default("")
            })
        )
        .required()
})
    .or("medicalRegistrationNumber", "regNo")
    .or("phone", "mobile");

// Doctor Login Validation
export const doctorLoginSchema = Joi.object({
    email: Joi.string().trim().email().lowercase().required(),
    password: Joi.string().required()
});

// Receptionist Access Code Login Validation
export const receptionistLoginSchema = Joi.object({
    clinicEmail: Joi.string().trim().email().lowercase().required(),
    accessCode: Joi.string().trim().pattern(/^\d{6}$/).required().messages({
        "string.pattern.base": "Access code must contain exactly 6 numeric digits"
    })
});

// Send OTP Validation
export const sendOTPSchema = Joi.object({
    identifier: Joi.string().trim().required(),
    role: Joi.string().valid("Doctor", "Patient", "doctor", "patient").optional(),
    purpose: Joi.string()
        .valid("DoctorLogin", "PatientLogin", "EmailVerification", "PasswordReset")
        .optional()
});

// Verify OTP Validation
export const verifyOTPSchema = Joi.object({
    identifier: Joi.string().trim().required(),
    otp: Joi.string().trim().pattern(/^\d{6}$/).required().messages({
        "string.pattern.base": "OTP must be a 6-digit numeric code"
    }),
    role: Joi.string().valid("Doctor", "Patient", "doctor", "patient").optional(),
    purpose: Joi.string()
        .valid("DoctorLogin", "PatientLogin", "EmailVerification", "PasswordReset")
        .optional()
});

// Forgot Password Validation
export const forgotPasswordSchema = Joi.object({
    email: Joi.string().trim().email().lowercase().required(),
    role: Joi.string().valid("Doctor", "Patient", "doctor", "patient").optional()
});

// Reset Password Validation
export const resetPasswordSchema = Joi.object({
    email: Joi.string().trim().email().lowercase().required(),
    role: Joi.string().valid("Doctor", "Patient", "doctor", "patient").optional(),
    otp: Joi.string().trim().pattern(/^\d{6}$/).optional(),
    token: Joi.string().trim().min(16).optional(),
    newPassword: Joi.string().pattern(STRONG_PASSWORD_REGEX).required().messages({
        "string.pattern.base": STRONG_PASSWORD_MSG
    }),
    confirmPassword: Joi.string().valid(Joi.ref("newPassword")).optional().messages({
        "any.only": "Passwords do not match"
    })
}).or("otp", "token");

export { normalizeIndianPhone, STRONG_PASSWORD_REGEX, STRONG_PASSWORD_MSG };
