import jwt from "jsonwebtoken";

import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { verifyAccessToken } from "../utils/generateToken.js";

import UserSession from "../models/UserSession.js";
import Doctor from "../models/Doctor.js";
import Receptionist from "../models/Receptionist.js";
import Patient from "../models/Patient.js";
import Clinic from "../models/Clinic.js";

const loadAndVerifyAccount = async (userId, role, clinicId) => {
    if (role === "Doctor") {
        const doctor = await Doctor.findById(userId).select("-password");
        if (!doctor || !doctor.isActive || doctor.accountStatus !== "active") {
            throw new ApiError(403, "Doctor account is inactive or unavailable");
        }

        const clinic = await Clinic.findOne({
            _id: doctor.clinicId,
            isActive: true,
            accountStatus: "active"
        });

        if (!clinic) {
            throw new ApiError(403, "Clinic is inactive or unavailable");
        }

        return { account: doctor, clinic, permissions: null };
    }

    if (role === "Receptionist") {
        const receptionist = await Receptionist.findById(userId).select("-password");
        if (!receptionist || !receptionist.isActive || receptionist.accountStatus !== "active") {
            throw new ApiError(403, "Receptionist account is inactive or revoked");
        }

        if (clinicId && receptionist.clinicId.toString() !== clinicId.toString()) {
            throw new ApiError(403, "Clinic session mismatch");
        }

        const clinic = await Clinic.findOne({
            _id: receptionist.clinicId,
            isActive: true,
            accountStatus: "active"
        });

        if (!clinic) {
            throw new ApiError(403, "Clinic is inactive or unavailable");
        }

        return { account: receptionist, clinic, permissions: receptionist.permissions };
    }

    if (role === "Patient") {
        const patient = await Patient.findById(userId).select("-password");
        if (!patient || !patient.isActive || patient.accountStatus !== "active") {
            throw new ApiError(403, "Patient account is inactive or unavailable");
        }
        if (!patient.portalEnabled) {
            throw new ApiError(403, "Patient portal is not activated");
        }

        return { account: patient, clinic: null, permissions: null };
    }

    throw new ApiError(401, "Invalid user role");
};

const authMiddleware = asyncHandler(async (req, res, next) => {
    const token = req.cookies?.accessToken;

    if (!token) {
        throw new ApiError(401, "Authentication required");
    }

    let decodedToken;

    try {
        decodedToken = verifyAccessToken(token);
    } catch {
        throw new ApiError(401, "Invalid or expired access token");
    }

    if (!decodedToken.sid || !decodedToken.userId || !decodedToken.role) {
        throw new ApiError(401, "Invalid access token payload");
    }

    // Verify active session in database
    const session = await UserSession.findOne({
        _id: decodedToken.sid,
        userId: decodedToken.userId,
        userRole: decodedToken.role,
        revokedAt: null,
        expiresAt: { $gt: new Date() }
    });

    if (!session) {
        throw new ApiError(401, "Session is invalid or revoked. Please login again.");
    }

    const { account, clinic, permissions } = await loadAndVerifyAccount(
        decodedToken.userId,
        decodedToken.role,
        session.clinicId
    );

    req.user = {
        userId: account._id.toString(),
        role: decodedToken.role,
        roleLower: decodedToken.role.toLowerCase(),
        clinicId: clinic ? clinic._id.toString() : null,
        sid: session._id.toString(),
        permissions
    };
    req.account = account;
    req.clinic = clinic;
    req.session = session;

    next();
});

export { loadAndVerifyAccount };
export default authMiddleware;
