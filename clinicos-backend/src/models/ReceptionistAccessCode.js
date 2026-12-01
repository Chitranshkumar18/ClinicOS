import mongoose from "mongoose";

const receptionistAccessCodeSchema = new mongoose.Schema(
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

        codeHash: {
            type: String,
            required: true,
            select: false
        },

        expiresAt: {
            type: Date,
            required: true
        },

        isUsed: {
            type: Boolean,
            default: false
        },

        usedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Receptionist",
            default: null
        },

        revokedAt: {
            type: Date,
            default: null
        },

        failedAttempts: {
            type: Number,
            default: 0,
            min: 0
        },

        lockedUntil: {
            type: Date,
            default: null
        },

        lastUsedAt: {
            type: Date,
            default: null
        },

        usageCount: {
            type: Number,
            default: 0,
            min: 0
        }
    },
    { timestamps: true }
);

// Automatically remove expired codes
receptionistAccessCodeSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

// Find active codes for a clinic
receptionistAccessCodeSchema.index({
    clinicId: 1,
    doctorId: 1,
    revokedAt: 1,
    createdAt: -1
});

const ReceptionistAccessCode = mongoose.model(
    "ReceptionistAccessCode",
    receptionistAccessCodeSchema
);

export default ReceptionistAccessCode;
