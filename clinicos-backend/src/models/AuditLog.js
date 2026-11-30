
import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
    {
        clinicId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Clinic",
            required: true
        },

        actorId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            refPath: "actorRole"
        },

        actorRole: {
            type: String,
            enum: ["Doctor", "Receptionist", "Patient"],
            required: true
        },

        action: {
            type: String,
            required: true,
            trim: true
        },

        resourceType: {
            type: String,
            required: true,
            trim: true
        },

        resourceId: {
            type: mongoose.Schema.Types.ObjectId,
            default: null
        },

        metadata: {
            type: mongoose.Schema.Types.Mixed,
            default: {}
        },

        ipAddress: {
            type: String,
            default: null
        },

        userAgent: {
            type: String,
            default: null
        }
    },
    { timestamps: true }
);

// Efficient clinic-wise audit history
auditLogSchema.index({
    clinicId: 1,
    createdAt: -1
});

// Efficient user-wise activity history
auditLogSchema.index({
    actorId: 1,
    actorRole: 1,
    createdAt: -1
});

const AuditLog = mongoose.model("AuditLog", auditLogSchema);

export default AuditLog;
