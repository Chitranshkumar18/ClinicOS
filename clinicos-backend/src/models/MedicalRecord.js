
import mongoose from "mongoose";

const medicalRecordSchema = new mongoose.Schema(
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

        diagnosis: {
            type: String,
            required: true,
            trim: true
        },

        symptoms: [{
            type: String,
            trim: true
        }],

        notes: {
            type: String,
            trim: true
        },

        allergies: [{
            type: String,
            trim: true
        }],

        medicalHistory: [{
            type: String,
            trim: true
        }],

        followUpDate: {
            type: Date
        }
    },
    {
        timestamps: true
    }
);

const MedicalRecord = mongoose.model(
    "MedicalRecord",
    medicalRecordSchema
);

export default MedicalRecord;
