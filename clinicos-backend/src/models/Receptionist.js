
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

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

// Hash password before saving
receptionistSchema.pre("save", async function () {
    if (!this.isModified("password")) return;

    this.password = await bcrypt.hash(this.password, 12);
});

// Verify password
receptionistSchema.methods.isPasswordCorrect = async function (password) {
    return await bcrypt.compare(password, this.password);
};

const Receptionist = mongoose.model(
    "Receptionist",
    receptionistSchema
);

export default Receptionist;
