
import mongoose from "mongoose";

const labReportSchema = new mongoose.Schema(
    {
        clinicId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Clinic",
            required: true
        },

        patientId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Patient",
            required: true
        },

        doctorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Doctor"
        },

        appointmentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Appointment"
        },

        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Receptionist",
            required: true
        },

        reportName: {
            type: String,
            required: true,
            trim: true
        },

        reportUrl: {
            type: String,
            required: true
        },

        reportType: {
            type: String,
            required: true,
            trim: true
        },

        reportDate: {
            type: Date,
            required: true
        },

        remarks: {
            type: String,
            trim: true
        },

        status: {
            type: String,
            enum: ["Available", "Archived"],
            default: "Available"
        }
    },
    {
        timestamps: true
    }
);

const LabReport = mongoose.model(
    "LabReport",
    labReportSchema
);

export default LabReport;

