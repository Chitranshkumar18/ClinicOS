import crypto from "crypto";

import Receptionist from "../models/Receptionist.js";
import ReceptionistAccessCode from "../models/ReceptionistAccessCode.js";
import Clinic from "../models/Clinic.js";
import Doctor from "../models/Doctor.js";

import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { setAuthCookies } from "../utils/generateToken.js";
import { formatAuthUser, formatClinic } from "../utils/formatUser.js";

import { createSession } from "../services/tokenService.js";
import { recordAuditLog } from "../services/auditService.js";

const MAX_CODE_ATTEMPTS = 5;

const hashCode = (code) => {
    return crypto.createHash("sha256").update(String(code)).digest("hex");
};

const timingSafeMatch = (a, b) => {
    const bufA = Buffer.from(a, "hex");
    const bufB = Buffer.from(b, "hex");
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
};

// Receptionist Login via Clinic/Doctor Registered Email + 6-Digit Access Code
const loginReceptionist = asyncHandler(async (req, res) => {
    const { clinicEmail, accessCode, email, password } = req.body;

    // Support legacy email+password receptionist login if called via /api/v1/receptionist/login
    if (!clinicEmail && !accessCode && email && password) {
        const receptionist = await Receptionist.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (!receptionist || !(await receptionist.isPasswordCorrect(password))) {
            throw new ApiError(401, "Invalid credentials");
        }

        if (!receptionist.isActive || receptionist.accountStatus !== "active") {
            throw new ApiError(403, "Your receptionist account is inactive");
        }

        const clinic = await Clinic.findOne({
            _id: receptionist.clinicId,
            isActive: true,
            accountStatus: "active"
        });

        if (!clinic) {
            throw new ApiError(403, "Clinic is inactive or unavailable");
        }

        const sessionData = await createSession(
            {
                _id: receptionist._id,
                role: "Receptionist",
                clinicId: receptionist.clinicId
            },
            req
        );

        const csrfToken = setAuthCookies(res, sessionData);

        await recordAuditLog({
            clinicId: clinic._id,
            actorId: receptionist._id,
            actorRole: "Receptionist",
            action: "RECEPTIONIST_LOGIN_SUCCESS",
            resourceType: "UserSession",
            resourceId: sessionData.session._id,
            req
        });

        return res.status(200).json(
            new ApiResponse(
                200,
                {
                    user: formatAuthUser(receptionist, "Receptionist", clinic),
                    clinic: formatClinic(clinic),
                    csrfToken
                },
                "Receptionist logged in successfully"
            )
        );
    }

    if (!clinicEmail || !accessCode) {
        throw new ApiError(400, "Clinic email and 6-digit access code are required");
    }

    const normalizedClinicEmail = clinicEmail.trim().toLowerCase();

    // Find active clinic by clinic email OR by an active doctor's registered email in that clinic
    let clinic = await Clinic.findOne({
        email: normalizedClinicEmail,
        isActive: true,
        accountStatus: "active"
    });

    if (!clinic) {
        const doctor = await Doctor.findOne({
            email: normalizedClinicEmail,
            isActive: true,
            accountStatus: "active"
        });

        if (doctor) {
            clinic = await Clinic.findOne({
                _id: doctor.clinicId,
                isActive: true,
                accountStatus: "active"
            });
        }
    }

    if (!clinic) {
        await recordAuditLog({
            actorRole: "Anonymous",
            action: "RECEPTIONIST_LOGIN_FAILED",
            resourceType: "ReceptionistAccessCode",
            metadata: { reason: "invalid_clinic_or_code" },
            req
        });
        throw new ApiError(401, "Invalid clinic email or access code");
    }

    const activeCodes = await ReceptionistAccessCode.find({
        clinicId: clinic._id,
        revokedAt: null,
        expiresAt: { $gt: new Date() }
    })
        .sort({ createdAt: -1 })
        .select("+codeHash");

    if (!activeCodes || activeCodes.length === 0) {
        await recordAuditLog({
            clinicId: clinic._id,
            actorRole: "Anonymous",
            action: "RECEPTIONIST_LOGIN_FAILED",
            resourceType: "ReceptionistAccessCode",
            metadata: { reason: "no_active_code" },
            req
        });
        throw new ApiError(401, "Invalid or expired clinic access code");
    }

    const lockedCode = activeCodes.find(
        (c) => (c.lockedUntil && c.lockedUntil > new Date()) || c.failedAttempts >= MAX_CODE_ATTEMPTS
    );

    if (lockedCode) {
        throw new ApiError(
            429,
            "Access code locked due to too many failed attempts. Please request a new code from the doctor."
        );
    }

    const incomingHash = hashCode(accessCode);
    const matchedCode = activeCodes.find((c) => timingSafeMatch(c.codeHash, incomingHash));

    if (!matchedCode) {
        for (const codeDoc of activeCodes) {
            codeDoc.failedAttempts += 1;
            if (codeDoc.failedAttempts >= MAX_CODE_ATTEMPTS) {
                codeDoc.revokedAt = new Date();
                codeDoc.lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
            }
            await codeDoc.save();
        }

        await recordAuditLog({
            clinicId: clinic._id,
            actorRole: "Anonymous",
            action: "RECEPTIONIST_LOGIN_FAILED",
            resourceType: "ReceptionistAccessCode",
            metadata: { reason: "incorrect_code" },
            req
        });

        throw new ApiError(401, "Invalid clinic email or access code");
    }

    // Ensure individual clinic-scoped receptionist identity
    let receptionist = null;
    if (matchedCode.usedBy) {
        receptionist = await Receptionist.findById(matchedCode.usedBy);
    }

    if (!receptionist) {
        const staffSuffix = matchedCode._id.toString().slice(-6);
        const generatedEmail = `frontdesk.${clinic._id.toString().slice(-6)}.${staffSuffix}@clinicos.internal`;
        const randomPassword = crypto.randomBytes(32).toString("hex");

        receptionist = await Receptionist.create({
            clinicId: clinic._id,
            name: "Front Desk Receptionist",
            email: generatedEmail,
            password: randomPassword,
            phone: clinic.phone || "9000000000",
            isActive: true,
            accountStatus: "active",
            permissions: {
                manageAppointments: true,
                manageBilling: true,
                manageLabReports: true,
                viewMedicalHistory: false
            }
        });
    }

    if (!receptionist.isActive || receptionist.accountStatus !== "active") {
        throw new ApiError(403, "Receptionist account is inactive or revoked");
    }

    if (receptionist.clinicId.toString() !== clinic._id.toString()) {
        throw new ApiError(403, "Clinic authorization mismatch");
    }

    matchedCode.usedBy = receptionist._id;
    matchedCode.failedAttempts = 0;
    matchedCode.lastUsedAt = new Date();
    matchedCode.usageCount += 1;
    await matchedCode.save();

    receptionist.lastLoginAt = new Date();
    await receptionist.save();

    const sessionData = await createSession(
        {
            _id: receptionist._id,
            role: "Receptionist",
            clinicId: clinic._id
        },
        req
    );

    const csrfToken = setAuthCookies(res, sessionData);

    await recordAuditLog({
        clinicId: clinic._id,
        actorId: receptionist._id,
        actorRole: "Receptionist",
        action: "RECEPTIONIST_LOGIN_SUCCESS",
        resourceType: "UserSession",
        resourceId: sessionData.session._id,
        metadata: { accessCodeId: matchedCode._id },
        req
    });

    res.status(200).json(
        new ApiResponse(
            200,
            {
                user: formatAuthUser(receptionist, "Receptionist", clinic),
                clinic: formatClinic(clinic),
                csrfToken
            },
            "Receptionist logged in successfully"
        )
    );
});

export { loginReceptionist };
