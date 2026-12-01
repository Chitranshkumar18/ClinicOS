
import mongoose from "mongoose";
import crypto from "crypto";
import bcrypt from "bcryptjs";

import Receptionist from "../models/Receptionist.js";
import ReceptionistAccessCode from "../models/ReceptionistAccessCode.js";

import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

// Activate Receptionist Account
const activateReceptionistAccount = asyncHandler(async (req, res) => {
    const { name, email, password, phone, accessCode } = req.body;

    // Basic validation
    if (!name || !email || !password || !phone || !accessCode) {
        throw new ApiError(400, "All fields are required");
    }

    if (password.length < 8) {
        throw new ApiError(400, "Password must be at least 8 characters");
    }

    if (!/^\d{6}$/.test(accessCode)) {
        throw new ApiError(400, "Invalid invitation code format");
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Hash invitation code using SHA-256
    const codeHash = crypto
        .createHash("sha256")
        .update(accessCode)
        .digest("hex");

    // Hash receptionist password
    const hashedPassword = await bcrypt.hash(password, 12);

    const session = await mongoose.startSession();

    let receptionist;

    try {
        await session.withTransaction(async () => {

            // Check whether email is already registered
            const existingReceptionist = await Receptionist.findOne({
                email: normalizedEmail
            }).session(session);

            if (existingReceptionist) {
                throw new ApiError(409, "Email is already registered");
            }

            // Verify and atomically consume invitation code
            const invitation = await ReceptionistAccessCode.findOneAndUpdate(
                {
                    codeHash,
                    isUsed: false,
                    revokedAt: null,
                    expiresAt: { $gt: new Date() }
                },
                {
                    $set: {
                        isUsed: true
                    }
                },
                {
                    new: true,
                    session
                }
            );

            if (!invitation) {
                throw new ApiError(
                    400,
                    "Invalid, expired or already used invitation code"
                );
            }

            // Create receptionist account
            const created = await Receptionist.create(
                [
                    {
                        clinicId: invitation.clinicId,
                        name: name.trim(),
                        email: normalizedEmail,
                        password: hashedPassword,
                        phone: phone.trim(),
                        isActive: true
                    }
                ],
                { session }
            );

            receptionist = created[0];
        });

    } finally {
        await session.endSession();
    }

    res.status(201).json(
        new ApiResponse(
            201,
            {
                receptionist: {
                    id: receptionist._id,
                    name: receptionist.name,
                    email: receptionist.email,
                    phone: receptionist.phone,
                    clinicId: receptionist.clinicId,
                    isActive: receptionist.isActive
                }
            },
            "Receptionist account activated successfully"
        )
    );
});

export {
    activateReceptionistAccount
};
