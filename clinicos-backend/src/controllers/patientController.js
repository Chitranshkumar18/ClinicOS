import asyncHandler from "../utils/asyncHandler.js";
import { createSession } from "../services/tokenService.js";
import { recordAuditLog } from "../services/auditService.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { setAuthCookies } from "../utils/generateToken.js";
import { formatAuthUser } from "../utils/formatUser.js";

import Patient from "../models/Patient.js";

const normalizePhoneInput = (rawPhone) => {
    const cleaned = String(rawPhone || "").replace(/[\s-]/g, "");
    const match = cleaned.match(/^(?:\+91|91)?([6-9]\d{9})$/);
    return match ? match[1] : cleaned;
};

// Register Patient (sets portalEnabled: true, creates session & cookies)
const registerPatient = asyncHandler(async (req, res) => {
    const {
        name,
        email,
        phone,
        mobile,
        password,
        age,
        dateOfBirth,
        gender,
        bloodGroup,
        address
    } = req.body;

    const normalizedPhone = normalizePhoneInput(phone || mobile);
    const normalizedEmail = email ? email.toLowerCase().trim() : undefined;

    const conditions = [{ phone: normalizedPhone }];
    if (normalizedEmail) {
        conditions.push({ email: normalizedEmail });
    }

    const existingPatient = await Patient.findOne({ $or: conditions });

    if (existingPatient) {
        throw new ApiError(
            409,
            "Patient with this phone or email already exists"
        );
    }

    const patient = await Patient.create({
        name: name.trim(),
        email: normalizedEmail,
        phone: normalizedPhone,
        password,
        age,
        dateOfBirth,
        gender,
        bloodGroup,
        address,
        portalEnabled: true,
        isVerified: true
    });

    const session = await createSession(
        {
            _id: patient._id,
            role: "Patient",
            clinicId: null
        },
        req
    );

    const csrfToken = setAuthCookies(res, session);

    await recordAuditLog({
        actorId: patient._id,
        actorRole: "Patient",
        action: "PATIENT_REGISTERED",
        resourceType: "Patient",
        resourceId: patient._id,
        req
    });

    res.status(201).json(
        new ApiResponse(
            201,
            {
                user: formatAuthUser(patient, "Patient"),
                csrfToken
            },
            "Patient registered successfully"
        )
    );
});

// Patient Login (supports email OR phone/mobile via identifier/email/phone/mobile)
const loginPatient = asyncHandler(async (req, res) => {
    const { identifier, email, phone, mobile, password } = req.body;
    const rawIdentifier = String(identifier || email || phone || mobile || "").trim();
    const normalizedEmail = rawIdentifier.toLowerCase();
    const normalizedPhone = normalizePhoneInput(rawIdentifier);

    const patient = await Patient.findOne({
        $or: [{ email: normalizedEmail }, { phone: normalizedPhone }]
    }).select("+password");

    if (!patient) {
        await recordAuditLog({
            actorRole: "Anonymous",
            action: "PATIENT_LOGIN_FAILED",
            resourceType: "Patient",
            metadata: { reason: "invalid_credentials" },
            req
        });
        throw new ApiError(401, "Invalid credentials");
    }

    const isPasswordValid = await patient.isPasswordCorrect(password);

    if (!isPasswordValid) {
        await recordAuditLog({
            actorId: patient._id,
            actorRole: "Patient",
            action: "PATIENT_LOGIN_FAILED",
            resourceType: "Patient",
            resourceId: patient._id,
            metadata: { reason: "invalid_password" },
            req
        });
        throw new ApiError(401, "Invalid credentials");
    }

    if (!patient.isActive || patient.accountStatus !== "active") {
        throw new ApiError(403, "Patient account is inactive");
    }

    if (!patient.portalEnabled) {
        throw new ApiError(403, "Patient portal is not activated");
    }

    const session = await createSession(
        {
            _id: patient._id,
            role: "Patient",
            clinicId: null
        },
        req
    );

    const csrfToken = setAuthCookies(res, session);

    await recordAuditLog({
        actorId: patient._id,
        actorRole: "Patient",
        action: "PATIENT_LOGIN_SUCCESS",
        resourceType: "UserSession",
        resourceId: session.session._id,
        req
    });

    res.status(200).json(
        new ApiResponse(
            200,
            {
                user: formatAuthUser(patient, "Patient"),
                csrfToken
            },
            "Login successful"
        )
    );
});

// Get Patient Profile
const getPatientProfile = asyncHandler(async (req, res) => {
    const patient = await Patient.findById(req.user.userId).select("-password");

    if (!patient) {
        throw new ApiError(404, "Patient not found");
    }

    res.status(200).json(
        new ApiResponse(
            200,
            formatAuthUser(patient, "Patient"),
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
        "age",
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
        updates.email = updates.email.toLowerCase().trim();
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
            formatAuthUser(patient, "Patient"),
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
