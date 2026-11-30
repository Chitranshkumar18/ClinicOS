
import mongoose from "mongoose";

const receptionistSchema = new mongoose.Schema(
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

        phone: {
            type: String,
            required: true,
            trim: true
        },

        isActive: {
            type: Boolean,
            default: true
        },

        permissions: {
            manageAppointments: {
                type: Boolean,
                default: true
            },

            manageBilling: {
                type: Boolean,
                default: true
            },

            manageLabReports: {
                type: Boolean,
                default: true
            },

            viewMedicalHistory: {
                type: Boolean,
                default: true
            }
        }
    },
    {
        timestamps: true
    }
);

const Receptionist = mongoose.model(
    "Receptionist",
    receptionistSchema
);

export default Receptionist;

