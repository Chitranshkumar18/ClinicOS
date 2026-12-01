import crypto from "crypto";
import mongoose from "mongoose";

import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { setAuthCookies, clearAuthCookies } from "../utils/generateToken.js";
import { formatAuthUser, formatClinic } from "../utils/formatUser.js";

import Clinic from "../models/Clinic.js";
import Doctor from "../models/Doctor.js";
import Patient from "../models/Patient.js";
import Receptionist from "../models/Receptionist.js";

import {
    createSession,
    rotateRefreshToken,
    revokeSession,
    revokeAllUserSessions
} from "../services/tokenService.js";
import { generateOTP, verifyOTP } from "../services/otpService.js";
import { sendEmail, isEmailConfigured } from "../services/emailService.js";
import { recordAuditLog } from "../services/auditService.js";
import { loadAndVerifyAccount } from "../middleware/authMiddleware.js";

const normalizeClinicAddress = (clinicAddress) => {
    if (typeof clinicAddress === "string") {
        return {
            street: clinicAddress.trim(),
            city: "",
            state: "",
            pincode: ""
        };
    }
    return {
        street: clinicAddress.street.trim(),
        city: (clinicAddress.city || "").trim(),
        state: (clinicAddress.state || "").trim(),
        pincode: (clinicAddress.pincode || "").trim()
    };
};

const normalizePhoneInput = (rawPhone) => {
    const cleaned = String(rawPhone || "").replace(/[\s-]/g, "");
    const match = cleaned.match(/^(?:\+91|91)?([6-9]\d{9})$/);
    return match ? match[1] : cleaned;
};

// Doctor Registration (atomic clinic + doctor creation)
const registerDoctor = asyncHandler(async (req, res) => {
    const {
        clinicName,
        doctorName,
        email,
        password,
        medicalRegistrationNumber,
        regNo,
        specialization,
        phone,
        mobile,
        clinicAddress
    } = req.body;

    const normalizedEmail = email.toLowerCase().trim();
    const normalizedPhone = normalizePhoneInput(phone || mobile);
    const normalizedRegNo = String(medicalRegistrationNumber || regNo).trim().toUpperCase();
    const addressObj = normalizeClinicAddress(clinicAddress);

    const existingDoctor = await Doctor.findOne({
        $or: [
            { email: normalizedEmail },
            { medicalRegistrationNumber: normalizedRegNo }
        ]
    });

    if (existingDoctor) {
        const conflictMsg =
            existingDoctor.email === normalizedEmail
                ? "Doctor email is already registered"
                : "Medical registration number is already registered";
        throw new ApiError(409, conflictMsg);
    }

    let clinic;
    let doctor;

    const session = await mongoose.startSession();
    try {
        await session.withTransaction(async () => {
            const [createdClinic] = await Clinic.create(
                [
                    {
                        name: clinicName.trim(),
                        email: normalizedEmail,
                        phone: normalizedPhone,
                        address: addressObj,
                        registrationNumber: normalizedRegNo
                    }
                ],
                { session }
            );

            const [createdDoctor] = await Doctor.create(
                [
                    {
                        clinicId: createdClinic._id,
                        name: doctorName.trim(),
                        email: normalizedEmail,
                        password,
                        medicalRegistrationNumber: normalizedRegNo,
                        specialization: specialization.trim(),
                        phone: normalizedPhone,
                        isVerified: true,
                        emailVerifiedAt: new Date()
                    }
                ],
                { session }
            );

            createdClinic.ownerDoctorId = createdDoctor._id;
            await createdClinic.save({ session });

            clinic = createdClinic;
            doctor = createdDoctor;
        });
    } catch (txError) {
        const isStandaloneMongo =
            txError?.code === 20 ||
            /Transaction numbers are only allowed on a replica set|does not support retryable writes|not a replica set/i.test(
                txError?.message || ""
            );

        if (!isStandaloneMongo) {
            throw txError;
        }

        // Compensating rollback for standalone MongoDB without replica set
        clinic = await Clinic.create({
            name: clinicName.trim(),
            email: normalizedEmail,
            phone: normalizedPhone,
            address: addressObj,
            registrationNumber: normalizedRegNo
        });

        try {
            doctor = await Doctor.create({
                clinicId: clinic._id,
                name: doctorName.trim(),
                email: normalizedEmail,
                password,
                medicalRegistrationNumber: normalizedRegNo,
                specialization: specialization.trim(),
                phone: normalizedPhone,
                isVerified: true,
                emailVerifiedAt: new Date()
            });

            clinic.ownerDoctorId = doctor._id;
            await clinic.save();
        } catch (doctorError) {
            await Clinic.deleteOne({ _id: clinic._id });
            throw doctorError;
        }
    } finally {
        await session.endSession();
    }

    const authSession = await createSession(
        {
            _id: doctor._id,
            role: "Doctor",
            clinicId: clinic._id
        },
        req
    );

    const csrfToken = setAuthCookies(res, authSession);

    await recordAuditLog({
        clinicId: clinic._id,
        actorId: doctor._id,
        actorRole: "Doctor",
        action: "DOCTOR_REGISTERED",
        resourceType: "Doctor",
        resourceId: doctor._id,
        req
    });

    res.status(201).json(
        new ApiResponse(
            201,
            {
                user: formatAuthUser(doctor, "Doctor", clinic),
                clinic: formatClinic(clinic),
                csrfToken
            },
            "Doctor registered successfully"
        )
    );
});

// Doctor Login
const loginDoctor = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const doctor = await Doctor.findOne({ email: normalizedEmail }).select("+password");

    if (!doctor) {
        await recordAuditLog({
            actorRole: "Anonymous",
            action: "DOCTOR_LOGIN_FAILED",
            resourceType: "Doctor",
            metadata: { reason: "invalid_credentials" },
            req
        });
        throw new ApiError(401, "Invalid credentials");
    }

    const isPasswordValid = await doctor.isPasswordCorrect(password);

    if (!isPasswordValid) {
        await recordAuditLog({
            clinicId: doctor.clinicId,
            actorId: doctor._id,
            actorRole: "Doctor",
            action: "DOCTOR_LOGIN_FAILED",
            resourceType: "Doctor",
            resourceId: doctor._id,
            metadata: { reason: "invalid_password" },
            req
        });
        throw new ApiError(401, "Invalid credentials");
    }

    if (!doctor.isActive || doctor.accountStatus !== "active") {
        throw new ApiError(403, "Doctor account is inactive");
    }

    if (!doctor.isVerified) {
        throw new ApiError(403, "Doctor email is not verified");
    }

    const clinic = await Clinic.findOne({
        _id: doctor.clinicId,
        isActive: true,
        accountStatus: "active"
    });

    if (!clinic) {
        throw new ApiError(403, "Clinic is inactive or unavailable");
    }

    const session = await createSession(
        {
            _id: doctor._id,
            role: "Doctor",
            clinicId: clinic._id
        },
        req
    );

    const csrfToken = setAuthCookies(res, session);

    await recordAuditLog({
        clinicId: clinic._id,
        actorId: doctor._id,
        actorRole: "Doctor",
        action: "DOCTOR_LOGIN_SUCCESS",
        resourceType: "UserSession",
        resourceId: session.session._id,
        req
    });

    res.status(200).json(
        new ApiResponse(
            200,
            {
                user: formatAuthUser(doctor, "Doctor", clinic),
                clinic: formatClinic(clinic),
                csrfToken
            },
            "Login successful"
        )
    );
});

const normalizeOtpKey = (identifier) => {
    const trimmed = String(identifier || "").trim().toLowerCase();
    const cleanedPhone = trimmed.replace(/[\s-]/g, "");
    const match = cleanedPhone.match(/^(?:\+91|91)?([6-9]\d{9})$/);
    return match ? match[1] : trimmed;
};

// Send OTP (DoctorLogin, PatientLogin, EmailVerification, PasswordReset)
const sendOTP = asyncHandler(async (req, res) => {
    const { identifier, role, purpose } = req.body;
    const normalizedIdentifier = String(identifier).trim().toLowerCase();
    const normalizedPhone = normalizePhoneInput(identifier);
    const otpKey = normalizeOtpKey(identifier);

    const resolvedRole =
        role?.toLowerCase() === "doctor" || purpose === "DoctorLogin"
            ? "Doctor"
            : "Patient";
    const resolvedPurpose =
        purpose || (resolvedRole === "Doctor" ? "DoctorLogin" : "PatientLogin");

    let targetUser = null;
    let targetEmail = null;

    if (resolvedRole === "Doctor") {
        targetUser = await Doctor.findOne({
            email: normalizedIdentifier,
            isActive: true,
            accountStatus: "active"
        });
        targetEmail = targetUser?.email || null;
    } else {
        targetUser = await Patient.findOne({
            $or: [{ email: normalizedIdentifier }, { phone: normalizedPhone }],
            isActive: true,
            accountStatus: "active"
        });
        targetEmail = targetUser?.email || null;
    }

    let emailStatus = { sent: false, configured: isEmailConfigured() };

    if (targetUser) {
        const key = resolvedRole === "Doctor" ? targetUser.email : otpKey;
        const { otp } = await generateOTP(key, resolvedRole, resolvedPurpose, {
            userId: targetUser._id
        });

        if (targetEmail && isEmailConfigured()) {
            emailStatus = await sendEmail({
                to: targetEmail,
                subject: "ClinicOS Verification Code",
                text: `Your ClinicOS verification code is ${otp}. It expires in 5 minutes.`,
                html: `<p>Your ClinicOS verification code is <strong>${otp}</strong>. It expires in 5 minutes.</p>`
            });
        }

        await recordAuditLog({
            clinicId: targetUser.clinicId || null,
            actorId: targetUser._id,
            actorRole: resolvedRole,
            action: "OTP_SENT",
            resourceType: "OTP",
            metadata: { purpose: resolvedPurpose, emailSent: emailStatus.sent },
            req
        });
    }

    res.status(200).json(
        new ApiResponse(
            200,
            {
                emailConfigured: isEmailConfigured(),
                emailSent: emailStatus.sent
            },
            "If an eligible account exists, a verification code has been sent"
        )
    );
});

// Verify OTP (login or email verification)
const verifyOTPHandler = asyncHandler(async (req, res) => {
    const { identifier, otp, role, purpose } = req.body;
    const normalizedIdentifier = String(identifier).trim().toLowerCase();
    const normalizedPhone = normalizePhoneInput(identifier);
    const otpKey = normalizeOtpKey(identifier);

    const resolvedRole =
        role?.toLowerCase() === "doctor" || purpose === "DoctorLogin"
            ? "Doctor"
            : "Patient";
    const resolvedPurpose =
        purpose || (resolvedRole === "Doctor" ? "DoctorLogin" : "PatientLogin");

    let account = null;
    let clinic = null;

    if (resolvedRole === "Doctor") {
        account = await Doctor.findOne({ email: normalizedIdentifier });
        if (account) {
            clinic = await Clinic.findOne({
                _id: account.clinicId,
                isActive: true,
                accountStatus: "active"
            });
        }
    } else {
        account = await Patient.findOne({
            $or: [{ email: normalizedIdentifier }, { phone: normalizedPhone }]
        });
    }

    const otpRecord = await verifyOTP(
        resolvedRole === "Doctor" ? normalizedIdentifier : otpKey,
        resolvedRole,
        resolvedPurpose,
        otp
    );

    if (!account || !account.isActive || account.accountStatus !== "active") {
        throw new ApiError(401, "Account is unavailable");
    }

    if (resolvedRole === "Doctor" && !clinic) {
        throw new ApiError(403, "Clinic is inactive or unavailable");
    }

    if (resolvedPurpose === "EmailVerification") {
        account.isVerified = true;
        if ("emailVerifiedAt" in account) {
            account.emailVerifiedAt = new Date();
        }
        await account.save();

        await recordAuditLog({
            clinicId: clinic?._id || null,
            actorId: account._id,
            actorRole: resolvedRole,
            action: "EMAIL_VERIFIED",
            resourceType: resolvedRole,
            resourceId: account._id,
            req
        });

        return res.status(200).json(
            new ApiResponse(200, { verified: true }, "Email verified successfully")
        );
    }

    if (resolvedRole === "Patient" && !account.portalEnabled) {
        account.portalEnabled = true;
        account.isVerified = true;
        await account.save();
    }

    const session = await createSession(
        {
            _id: account._id,
            role: resolvedRole,
            clinicId: clinic?._id || null
        },
        req
    );

    const csrfToken = setAuthCookies(res, session);

    await recordAuditLog({
        clinicId: clinic?._id || null,
        actorId: account._id,
        actorRole: resolvedRole,
        action: "OTP_LOGIN_SUCCESS",
        resourceType: "UserSession",
        resourceId: session.session._id,
        metadata: { otpId: otpRecord._id },
        req
    });

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                user: formatAuthUser(account, resolvedRole, clinic),
                clinic: formatClinic(clinic),
                csrfToken
            },
            "OTP verified successfully"
        )
    );
});

// Forgot Password
const forgotPassword = asyncHandler(async (req, res) => {
    const { email, role } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    let account = null;
    let resolvedRole = null;

    if (!role || role.toLowerCase() === "doctor") {
        account = await Doctor.findOne({
            email: normalizedEmail,
            isActive: true,
            accountStatus: "active"
        });
        if (account) resolvedRole = "Doctor";
    }

    if (!account && (!role || role.toLowerCase() === "patient")) {
        account = await Patient.findOne({
            email: normalizedEmail,
            isActive: true,
            accountStatus: "active"
        });
        if (account) resolvedRole = "Patient";
    }

    let emailStatus = { sent: false, configured: isEmailConfigured() };

    if (account && resolvedRole) {
        const { otp } = await generateOTP(normalizedEmail, resolvedRole, "PasswordReset", {
            userId: account._id
        });

        const rawResetToken = crypto.randomBytes(32).toString("hex");
        account.passwordResetTokenHash = crypto
            .createHash("sha256")
            .update(rawResetToken)
            .digest("hex");
        account.passwordResetExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
        await account.save();

        if (isEmailConfigured()) {
            const resetUrl = `${process.env.FRONTEND_URL || "http://localhost:3000"}/forgot-password?email=${encodeURIComponent(normalizedEmail)}&token=${rawResetToken}`;
            emailStatus = await sendEmail({
                to: normalizedEmail,
                subject: "ClinicOS Password Reset Instructions",
                text: `Your ClinicOS password reset code is ${otp} (valid for 5 minutes). Or use this reset link (valid for 15 minutes): ${resetUrl}`,
                html: `<p>Your ClinicOS password reset code is <strong>${otp}</strong> (valid for 5 minutes).</p><p>You can also reset using <a href="${resetUrl}">this link</a> (valid for 15 minutes).</p>`
            });
        }

        await recordAuditLog({
            clinicId: account.clinicId || null,
            actorId: account._id,
            actorRole: resolvedRole,
            action: "PASSWORD_RESET_REQUESTED",
            resourceType: resolvedRole,
            resourceId: account._id,
            metadata: { emailSent: emailStatus.sent },
            req
        });
    }

    res.status(200).json(
        new ApiResponse(
            200,
            {
                emailConfigured: isEmailConfigured(),
                emailSent: emailStatus.sent
            },
            "If an account with that email exists, password reset instructions have been sent"
        )
    );
});

// Reset Password (supports OTP or reset token, single-use, revokes all sessions)
const resetPassword = asyncHandler(async (req, res) => {
    const { email, role, otp, token, newPassword } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    let account = null;
    let resolvedRole = null;

    if (!role || role.toLowerCase() === "doctor") {
        account = await Doctor.findOne({ email: normalizedEmail }).select(
            "+passwordResetTokenHash +passwordResetExpiresAt"
        );
        if (account) resolvedRole = "Doctor";
    }

    if (!account && (!role || role.toLowerCase() === "patient")) {
        account = await Patient.findOne({ email: normalizedEmail }).select(
            "+passwordResetTokenHash +passwordResetExpiresAt"
        );
        if (account) resolvedRole = "Patient";
    }

    if (!account || !resolvedRole) {
        throw new ApiError(400, "Invalid or expired reset credentials");
    }

    if (otp) {
        await verifyOTP(normalizedEmail, resolvedRole, "PasswordReset", otp);
    } else if (token) {
        const incomingHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        const storedHash = account.passwordResetTokenHash || "";
        const bufA = Buffer.from(incomingHash, "hex");
        const bufB = Buffer.from(storedHash, "hex");

        const isValidToken =
            Boolean(storedHash) &&
            account.passwordResetExpiresAt &&
            account.passwordResetExpiresAt > new Date() &&
            bufA.length === bufB.length &&
            crypto.timingSafeEqual(bufA, bufB);

        if (!isValidToken) {
            throw new ApiError(400, "Invalid or expired reset token");
        }
    }

    account.password = newPassword;
    account.passwordResetTokenHash = null;
    account.passwordResetExpiresAt = null;
    await account.save();

    await revokeAllUserSessions(account._id, resolvedRole);
    clearAuthCookies(res);

    await recordAuditLog({
        clinicId: account.clinicId || null,
        actorId: account._id,
        actorRole: resolvedRole,
        action: "PASSWORD_RESET_COMPLETED",
        resourceType: resolvedRole,
        resourceId: account._id,
        req
    });

    res.status(200).json(
        new ApiResponse(200, null, "Password reset successfully")
    );
});

// Refresh Access Token (rotates refresh token and checks user status)
const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookies?.refreshToken;

    if (!incomingRefreshToken) {
        throw new ApiError(401, "Refresh token is missing");
    }

    const { accessToken, refreshToken, decoded } =
        await rotateRefreshToken(incomingRefreshToken);

    const { account, clinic } = await loadAndVerifyAccount(
        decoded.userId,
        decoded.role,
        decoded.clinicId
    );

    const csrfToken = setAuthCookies(res, { accessToken, refreshToken });

    res.status(200).json(
        new ApiResponse(
            200,
            {
                user: formatAuthUser(account, decoded.role, clinic),
                clinic: formatClinic(clinic),
                csrfToken
            },
            "Access token refreshed successfully"
        )
    );
});

// Logout Current Session
const logout = asyncHandler(async (req, res) => {
    await revokeSession(req.user.sid, req.user.userId);
    clearAuthCookies(res);

    await recordAuditLog({
        clinicId: req.user.clinicId || null,
        actorId: req.user.userId,
        actorRole: req.user.role,
        action: "LOGOUT",
        resourceType: "UserSession",
        resourceId: req.user.sid,
        req
    });

    res.status(200).json(
        new ApiResponse(200, null, "Logged out successfully")
    );
});

// Logout All Sessions
const logoutAll = asyncHandler(async (req, res) => {
    const revokedCount = await revokeAllUserSessions(req.user.userId, req.user.role);
    clearAuthCookies(res);

    await recordAuditLog({
        clinicId: req.user.clinicId || null,
        actorId: req.user.userId,
        actorRole: req.user.role,
        action: "LOGOUT_ALL",
        resourceType: "UserSession",
        metadata: { revokedCount },
        req
    });

    res.status(200).json(
        new ApiResponse(200, { revokedCount }, "Logged out from all sessions")
    );
});

// Get Current Authenticated User
const getMe = asyncHandler(async (req, res) => {
    let csrfToken = req.cookies?.csrfToken;
    if (!csrfToken) {
        csrfToken = crypto.randomBytes(24).toString("hex");
        const isProd = process.env.NODE_ENV === "production";
        res.cookie("csrfToken", csrfToken, {
            httpOnly: true,
            secure: isProd,
            sameSite: isProd ? "none" : "lax",
            path: "/",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });
    }
    res.setHeader("X-CSRF-Token", csrfToken);

    res.status(200).json(
        new ApiResponse(
            200,
            {
                user: formatAuthUser(req.account, req.user.role, req.clinic),
                clinic: formatClinic(req.clinic),
                csrfToken
            },
            "Authenticated user fetched successfully"
        )
    );
});

export {
    registerDoctor,
    loginDoctor,
    sendOTP,
    verifyOTPHandler,
    forgotPassword,
    resetPassword,
    refreshAccessToken,
    logout,
    logoutAll,
    getMe
};
