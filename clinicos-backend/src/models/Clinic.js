import mongoose from "mongoose";

const clinicSchema = new mongoose.Schema(
    {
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

        phone: {
            type: String,
            required: true,
            trim: true
        },

        address: {
            street: {
                type: String,
                required: true,
                trim: true
            },
            city: {
                type: String,
                trim: true,
                default: ""
            },
            state: {
                type: String,
                trim: true,
                default: ""
            },
            pincode: {
                type: String,
                trim: true,
                default: ""
            }
        },

        registrationNumber: {
            type: String,
            trim: true
        },

        ownerDoctorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Doctor",
            default: null
        },

        accountStatus: {
            type: String,
            enum: ["active", "inactive", "suspended"],
            default: "active"
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

clinicSchema.index({ email: 1 });
clinicSchema.index({ isActive: 1, accountStatus: 1 });

const Clinic = mongoose.model("Clinic", clinicSchema);

export default Clinic;
