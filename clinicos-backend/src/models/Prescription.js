
import mongoose from "mongoose";

const medicineSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        dosage: {
            type: String,
            required: true,
            trim: true
        },

        frequency: {
            type: String,
            required: true,
            trim: true
        },

        duration: {
            type: String,
            required: true,
            trim: true
        },

        timing: {
            type: String,
            trim: true
        },

        instructions: {
            type: String,
            trim: true
        }
    },
    {
        _id: false
    }
);

const prescriptionSchema = new mongoose.Schema(
    {
        clinicId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Clinic",
            required: true
        },

        doctorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Doctor",
            required: true
        },

        patientId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Patient",
            required: true
        },

        appointmentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Appointment"
        },

        medicalRecordId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "MedicalRecord"
        },

        diagnosis: {
            type: String,
            trim: true
        },

        medicines: {
            type: [medicineSchema],
            required: true,
            validate: {
                validator: function (medicines) {
                    return medicines.length > 0;
                },
                message: "At least one medicine is required"
            }
        },

        instructions: {
            type: String,
            trim: true
        },

        followUpDate: {
            type: Date
        },

        status: {
            type: String,
            enum: ["Active", "Completed", "Cancelled"],
            default: "Active"
        }
    },
    {
        timestamps: true
    }
);

const Prescription = mongoose.model(
    "Prescription",
    prescriptionSchema
);

export default Prescription;
