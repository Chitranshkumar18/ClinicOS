import crypto from "crypto";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const patientSchema = new mongoose.Schema(
    {
        patientId: {
            type: String,
            unique: true,
            sparse: true,
            trim: true
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            lowercase: true,
            trim: true,
            sparse: true,
            unique: true
        },

        phone: {
            type: String,
            required: true,
            trim: true,
            unique: true
        },

        password: {
            type: String,
            select: false
        },

        age: {
            type: Number,
            min: 0,
            max: 130
        },

        dateOfBirth: Date,

        gender: {
            type: String,
            enum: ["Male", "Female", "Other"]
        },

        bloodGroup: {
            type: String,
            enum: [
                "A+", "A-", "B+", "B-",
                "AB+", "AB-", "O+", "O-"
            ]
        },

        address: {
            street: String,
            city: String,
            state: String,
            pincode: String
        },

        clinicIds: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Clinic"
            }
        ],

        role: {
            type: String,
            enum: ["Patient"],
            default: "Patient"
        },

        accountStatus: {
            type: String,
            enum: ["active", "inactive", "suspended"],
            default: "active"
        },

        isVerified: {
            type: Boolean,
            default: false
        },

        isActive: {
            type: Boolean,
            default: true
        },

        portalEnabled: {
            type: Boolean,
            default: false
        },

        qrTokenHash: {
            type: String,
            select: false,
            default: null
        },

        qrTokenExpiresAt: {
            type: Date,
            select: false,
            default: null
        },

        passwordResetTokenHash: {
            type: String,
            select: false,
            default: null
        },

        passwordResetExpiresAt: {
            type: Date,
            select: false,
            default: null
        }
    },
    {
        timestamps: true
    }
);

patientSchema.index({ clinicIds: 1 });

// Generate unique patientId and hash password before saving
patientSchema.pre("save", async function () {
    if (!this.patientId) {
        this.patientId = `PAT-${crypto.randomInt(100000, 999999)}`;
    }

    if (!this.isModified("password") || !this.password) return;

    this.password = await bcrypt.hash(this.password, 12);
});

// Compare password
patientSchema.methods.isPasswordCorrect = async function (password) {
    if (!this.password) return false;
    return await bcrypt.compare(password, this.password);
};

const Patient = mongoose.model("Patient", patientSchema);

export default Patient;
