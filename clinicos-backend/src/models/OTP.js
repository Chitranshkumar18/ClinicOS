import mongoose from "mongoose";

const otpSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            default: null
        },

        identifier: {
            type: String,
            required: true,
            trim: true,
            lowercase: true
        },

        userRole: {
            type: String,
            enum: ["Doctor", "Patient", "Receptionist"],
            required: true
        },

        purpose: {
            type: String,
            enum: [
                "DoctorLogin",
                "PatientLogin",
                "EmailVerification",
                "PasswordReset"
            ],
            required: true
        },

        otpHash: {
            type: String,
            required: true,
            select: false
        },

        expiresAt: {
            type: Date,
            required: true
        },

        attempts: {
            type: Number,
            default: 0,
            min: 0
        },

        lastSentAt: {
            type: Date,
            default: Date.now
        },

        consumedAt: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

// Automatically delete expired OTP documents
otpSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

// Helps find OTPs for a particular user and purpose
otpSchema.index({
    identifier: 1,
    userRole: 1,
    purpose: 1,
    createdAt: -1
});

const OTP = mongoose.model("OTP", otpSchema);

export default OTP;
