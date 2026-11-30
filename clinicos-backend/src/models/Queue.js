
import mongoose from "mongoose";

const queueSchema = new mongoose.Schema(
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

        queueDate: {
            type: Date,
            required: true
        },

        appointmentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Appointment",
            required: true
        },

        patientId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Patient",
            required: true
        },

        tokenNumber: {
            type: Number,
            required: true,
            min: 1
        },

        status: {
            type: String,
            enum: [
                "Waiting",
                "In Consultation",
                "Completed",
                "Skipped",
                "Cancelled"
            ],
            default: "Waiting"
        },

        estimatedWaitMinutes: {
            type: Number,
            min: 0,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

// Prevent duplicate tokens for the same doctor and date
queueSchema.index(
    {
        clinicId: 1,
        doctorId: 1,
        queueDate: 1,
        tokenNumber: 1
    },
    { unique: true }
);

queueSchema.index(
    { appointmentId: 1 },
    { unique: true }
)

const Queue = mongoose.model("Queue", queueSchema);

export default Queue;
