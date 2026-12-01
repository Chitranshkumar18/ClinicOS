
import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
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

        appointmentDate: {
            type: Date,
            required: true
        },

        appointmentTime: {
            type: String,
            required: true
        },

        appointmentType: {
            type: String,
            enum: ["Online", "Walk-in"],
            default: "Online"
        },

        status: {
            type: String,
            enum: [
                "Booked",
                "Confirmed",
                "Waiting",
                "In Consultation",
                "Completed",
                "Cancelled",
                "No Show"
            ],
            default: "Booked"
        },

        reason: {
            type: String,
            trim: true
        },

        notes: {
            type: String,
            trim: true
        }
    },
    {
        timestamps: true
    }
);

const Appointment = mongoose.model(
    "Appointment",
    appointmentSchema
);

export default Appointment;
