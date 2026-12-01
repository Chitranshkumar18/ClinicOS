
import Joi from "joi";

// Medicine Validation
const medicineSchema = Joi.object({
    name: Joi.string().trim().required(),

    dosage: Joi.string().trim().required(),

    frequency: Joi.string().trim().required(),

    duration: Joi.string().trim().required(),

    timing: Joi.string().trim().allow(""),

    instructions: Joi.string().trim().allow("")
});

// Create Prescription Validation
export const createPrescriptionSchema = Joi.object({
    patientId: Joi.string()
        .hex()
        .length(24)
        .required(),

    appointmentId: Joi.string()
        .hex()
        .length(24)
        .optional(),

    medicalRecordId: Joi.string()
        .hex()
        .length(24)
        .optional(),

    diagnosis: Joi.string()
        .trim()
        .required(),

    medicines: Joi.array()
        .items(medicineSchema)
        .min(1)
        .required(),

    instructions: Joi.string()
        .trim()
        .allow(""),

    followUpDate: Joi.date()
        .iso()
        .optional()
});
