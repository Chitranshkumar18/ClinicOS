
import bcrypt from "bcryptjs";

import Receptionist from "../models/Receptionist.js";
import Clinic from "../models/Clinic.js";

import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

import { createSession } from "../services/tokenService.js";

// Receptionist Login
const loginReceptionist = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        throw new ApiError(400, "Email and password are required");
    }

    const receptionist = await Receptionist.findOne({
        email: email.trim().toLowerCase()
    }).select("+password");

    if (!receptionist) {
        throw new ApiError(401, "Invalid email or password");
    }

    if (!receptionist.isActive) {
        throw new ApiError(403, "Your receptionist account is inactive");
    }

    const isPasswordCorrect = await bcrypt.compare(
        password,
        receptionist.password
    );

    if (!isPasswordCorrect) {
        throw new ApiError(401, "Invalid email or password");
    }

    const clinic = await Clinic.findOne({
        _id: receptionist.clinicId,
        isActive: true
    });

    if (!clinic) {
        throw new ApiError(403, "Clinic is inactive or unavailable");
    }

    const sessionData = await createSession({
        userId: receptionist._id,
        userRole: "Receptionist",
        clinicId: receptionist.clinicId,
        userAgent: req.get("user-agent"),
        ipAddress: req.ip
    });

    const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
    };

    res.cookie("accessToken", sessionData.accessToken, {
        ...cookieOptions,
        maxAge: 15 * 60 * 1000
    });

    res.cookie("refreshToken", sessionData.refreshToken, {
        ...cookieOptions,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: "/api/v1/auth/refresh"
    });

    res.status(200).json(
        new ApiResponse(
            200,
            {
                receptionist: {
                    id: receptionist._id,
                    name: receptionist.name,
                    email: receptionist.email,
                    phone: receptionist.phone,
                    clinicId: receptionist.clinicId,
                    permissions: receptionist.permissions
                }
            },
            "Receptionist logged in successfully"
        )
    );
});

export { loginReceptionist };
