
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const patientSchema = new mongoose.Schema(
    {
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
        }
    },
    {
        timestamps: true
    }
);

// Hash password before saving
patientSchema.pre("save", async function () {
    if (!this.isModified("password") || !this.password) return;

    this.password = await bcrypt.hash(this.password, 12);
});

// Compare password
patientSchema.methods.isPasswordCorrect = async function (password) {
    return await bcrypt.compare(password, this.password);
};

const Patient = mongoose.model("Patient", patientSchema);

export default Patient;
