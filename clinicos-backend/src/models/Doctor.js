import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const doctorSchema = new mongoose.Schema(
    {
        clinicId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Clinic",
            required: true
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true,
            minlength: 8,
            select: false
        },

        medicalRegistrationNumber: {
            type: String,
            required: true,
            trim: true,
            uppercase: true
        },

        specialization: {
            type: String,
            required: true,
            trim: true
        },

        phone: {
            type: String,
            required: true,
            trim: true
        },

        role: {
            type: String,
            enum: ["Doctor"],
            default: "Doctor"
        },

        accountStatus: {
            type: String,
            enum: ["active", "inactive", "suspended"],
            default: "active"
        },

        isVerified: {
            type: Boolean,
            default: true
        },

        emailVerifiedAt: {
            type: Date,
            default: Date.now
        },

        isActive: {
            type: Boolean,
            default: true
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

doctorSchema.index({ email: 1 }, { unique: true });
doctorSchema.index({ medicalRegistrationNumber: 1 }, { unique: true });
doctorSchema.index({ clinicId: 1 });

// Hash password before saving
doctorSchema.pre("save", async function () {
    if (!this.isModified("password")) return;

    this.password = await bcrypt.hash(this.password, 12);
});

// Verify password
doctorSchema.methods.isPasswordCorrect = async function (password) {
    return await bcrypt.compare(password, this.password);
};

const Doctor = mongoose.model("Doctor", doctorSchema);

export default Doctor;
