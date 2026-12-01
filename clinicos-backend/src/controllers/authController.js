import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

import Clinic from "../models/Clinic.js";
import Doctor from "../models/Doctor.js";

import { createSession, rotateRefreshToken, revokeSession } from "../services/tokenService.js";

// Cookie configuration
const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
};

// Doctor Registration
const registerDoctor = asyncHandler(async (req, res) => {
    const {
        clinicName,
        doctorName,
        email,
        password,
        medicalRegistrationNumber,
        specialization,
        phone,
        clinicAddress
    } = req.body;

    const normalizedEmail = email.toLowerCase().trim();

    const existingDoctor = await Doctor.findOne({
        email: normalizedEmail
    });

    if (existingDoctor) {
        throw new ApiError(409, "Doctor email is already registered");
    }

    const clinic = await Clinic.create({
        name: clinicName,
        email: normalizedEmail,
        phone,
        address: clinicAddress
    });

    const doctor = await Doctor.create({
        clinicId: clinic._id,
        name: doctorName,
        email: normalizedEmail,
        password,
        medicalRegistrationNumber,
        specialization,
        phone
    });

    res.status(201).json(
        new ApiResponse(
            201,
            {
                clinicId: clinic._id,
                doctorId: doctor._id
            },
            "Doctor registered successfully"
        )
    );
});

// Doctor Login
const loginDoctor = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const doctor = await Doctor.findOne({
        email: email.toLowerCase().trim()
    }).select("+password");

    if (!doctor) {
        throw new ApiError(401, "Invalid email or password");
    }

    if (!doctor.isActive) {
        throw new ApiError(403, "Doctor account is inactive");
    }

    const isPasswordValid = await doctor.isPasswordCorrect(password);

    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid email or password");
    }

    const session = await createSession(
        {
            ...doctor.toObject(),
            role: "Doctor"
        },
        req
    );

    res.cookie("accessToken", session.accessToken, {
        ...cookieOptions,
        maxAge: 15 * 60 * 1000
    });

    res.cookie("refreshToken", session.refreshToken, {
        ...cookieOptions,
        path: "/api/v1/auth/refresh",
        maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.status(200).json(
        new ApiResponse(
            200,
            {
                doctor: {
                    id: doctor._id,
                    name: doctor.name,
                    email: doctor.email,
                    clinicId: doctor.clinicId
                }
            },
            "Doctor logged in successfully"
        )
    );
});

// Refresh Access Token
const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookies?.refreshToken;

    if (!incomingRefreshToken) {
        throw new ApiError(401, "Refresh token is missing");
    }

    const { accessToken, refreshToken } =
        await rotateRefreshToken(incomingRefreshToken);

    res.cookie("accessToken", accessToken, {
        ...cookieOptions,
        maxAge: 15 * 60 * 1000
    });

    res.cookie("refreshToken", refreshToken, {
        ...cookieOptions,
        path: "/api/v1/auth/refresh",
        maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.status(200).json(
        new ApiResponse(200, null, "Access token refreshed successfully")
    );
});

// Doctor Logout
const logoutDoctor = asyncHandler(async (req, res) => {
    await revokeSession(req.user.sid, req.user.userId);

    res.clearCookie("accessToken", cookieOptions);

    res.clearCookie("refreshToken", {
        ...cookieOptions,
        path: "/api/v1/auth/refresh"
    });

    res.status(200).json(
        new ApiResponse(200, null, "Doctor logged out successfully")
    );
});

export {
    registerDoctor,
    loginDoctor,
    refreshAccessToken,
    logoutDoctor
};
