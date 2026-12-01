import mongoose from "mongoose";

const userSessionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            refPath: "userRole"
        },

        userRole: {
            type: String,
            enum: ["Doctor", "Receptionist", "Patient"],
            required: true
        },

        clinicId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Clinic",
            default: null
        },

        refreshTokenHash: {
            type: String,
            required: true,
            select: false
        },

        tokenFamily: {
            type: String,
            required: true
        },

        expiresAt: {
            type: Date,
            required: true
        },

        revokedAt: {
            type: Date,
            default: null
        },

        replacedByTokenHash: {
            type: String,
            default: null,
            select: false
        },

        replacedAt: {
            type: Date,
            default: null
        },

        userAgent: {
            type: String,
            default: null
        },

        ipAddress: {
            type: String,
            default: null
        }
    },
    { timestamps: true }
);

userSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
userSessionSchema.index({ tokenFamily: 1 });
userSessionSchema.index({
    userId: 1,
    userRole: 1,
    revokedAt: 1
});

const UserSession = mongoose.model("UserSession", userSessionSchema);

export default UserSession;
