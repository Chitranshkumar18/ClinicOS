
import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
    {
        recipientId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            refPath: "recipientRole"
        },

        recipientRole: {
            type: String,
            required: true,
            enum: ["Doctor", "Patient", "Receptionist"]
        },

        clinicId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Clinic"
        },

        title: {
            type: String,
            required: true,
            trim: true
        },

        message: {
            type: String,
            required: true,
            trim: true
        },

        type: {
            type: String,
            enum: [
                "Appointment",
                "Prescription",
                "LabReport",
                "Payment",
                "Queue",
                "General"
            ],
            default: "General"
        },

        referenceId: {
            type: mongoose.Schema.Types.ObjectId
        },

        isRead: {
            type: Boolean,
            default: false
        },

        readAt: {
            type: Date
        }
    },
    {
        timestamps: true
    }
);

notificationSchema.index({
    recipientId: 1,
    recipientRole: 1,
    isRead: 1,
    createdAt: -1
});

const Notification = mongoose.model(
    "Notification",
    notificationSchema
);

export default Notification;
