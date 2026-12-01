
import asyncHandler from "../utils/asyncHandler.js";
import { createSession } from "../services/tokenService.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

import Patient from "../models/Patient.js";

// Register Patient
const registerPatient = asyncHandler(async (req, res) => {
    const {
        name,
        email,
        phone,
        password,
        dateOfBirth,
        gender,
        bloodGroup,
        address
    } = req.body;

    const conditions = [{ phone }];

    if (email) {
        conditions.push({ email: email.toLowerCase() });
    }

    const existingPatient = await Patient.findOne({
        $or: conditions
    });

    if (existingPatient) {
        throw new ApiError(
            409,
            "Patient with this phone or email already exists"
        );
    }

    const patient = await Patient.create({
        name,
        email: email || undefined,
        phone,
        password,
        dateOfBirth,
        gender,
        bloodGroup,
        address
    });

    res.status(201).json(
        new ApiResponse(
            201,
            {
                patientId: patient._id,
                name: patient.name,
                phone: patient.phone
            },
            "Patient registered successfully"
        )
    );
});


const loginPatient = asyncHandler(async (req, res) => {
    const { phone, password } = req.body;

    const patient = await Patient.findOne({ phone })
        .select("+password");

    if (!patient) {
        throw new ApiError(401, "Invalid phone or password");
    }

    if (!patient.isActive) {
        throw new ApiError(403, "Patient account is inactive");
    }

    if (!patient.portalEnabled) {
        throw new ApiError(403, "Patient portal is not activated");
    }

    const isPasswordValid =
        await patient.isPasswordCorrect(password);

    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid phone or password");
    }

    const session = await createSession(
        {
            ...patient.toObject(),
            role: "Patient"
        },
        req
    );

    const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production"
            ? "none"
            : "lax"
    };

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
                patient: {
                    id: patient._id,
                    name: patient.name,
                    phone: patient.phone
                }
            },
            "Patient logged in successfully"
        )
    );
});


// Get Patient Profile
const getPatientProfile = asyncHandler(async (req, res) => {
    const patient = await Patient.findById(req.user.userId)
        .select("-password");

    if (!patient) {
        throw new ApiError(404, "Patient not found");
    }

    res.status(200).json(
        new ApiResponse(
            200,
            patient,
            "Patient profile fetched successfully"
        )
    );
});

// Update Patient Profile
const updatePatientProfile = asyncHandler(async (req, res) => {
    const allowedFields = [
        "name",
        "email",
        "phone",
        "dateOfBirth",
        "gender",
        "bloodGroup",
        "address"
    ];

    const updates = {};

    for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
            updates[field] = req.body[field];
        }
    }

    if (updates.email) {
        updates.email = updates.email.toLowerCase();
    }

    if (Object.keys(updates).length === 0) {
        throw new ApiError(400, "No valid fields provided for update");
    }

    const patient = await Patient.findByIdAndUpdate(
        req.user.userId,
        { $set: updates },
        {
            new: true,
            runValidators: true
        }
    ).select("-password");

    if (!patient) {
        throw new ApiError(404, "Patient not found");
    }

    res.status(200).json(
        new ApiResponse(
            200,
            patient,
            "Patient profile updated successfully"
        )
    );
});

export {
    registerPatient,
    getPatientProfile,
    updatePatientProfile,
    loginPatient
};
