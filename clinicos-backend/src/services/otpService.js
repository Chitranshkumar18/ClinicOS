
import crypto from "crypto";
import OTP from "../models/OTP.js";
import ApiError from "../utils/ApiError.js";

const hashOTP = (otp) => {
    return crypto
        .createHash("sha256")
        .update(otp)
        .digest("hex");
};

// Generate and store OTP
const generateOTP = async (identifier, userRole, purpose) => {
    const normalizedIdentifier = identifier.trim().toLowerCase();

    const otp = crypto.randomInt(100000, 1000000).toString();

    await OTP.updateMany(
        {
            identifier: normalizedIdentifier,
            userRole,
            purpose,
            consumedAt: null
        },
        {
            $set: {
                consumedAt: new Date()
            }
        }
    );

    await OTP.create({
        identifier: normalizedIdentifier,
        userRole,
        purpose,
        otpHash: hashOTP(otp),
        expiresAt: new Date(Date.now() + 5 * 60 * 1000)
    });

    return otp;
};

// Verify OTP
const verifyOTP = async (identifier, userRole, purpose, otp) => {
    const normalizedIdentifier = identifier.trim().toLowerCase();

    const otpRecord = await OTP.findOne({
        identifier: normalizedIdentifier,
        userRole,
        purpose,
        consumedAt: null,
        expiresAt: { $gt: new Date() }
    })
        .sort({ createdAt: -1 })
        .select("+otpHash");

    if (!otpRecord) {
        throw new ApiError(400, "OTP is invalid or expired");
    }

    if (otpRecord.attempts >= 5) {
        otpRecord.consumedAt = new Date();
        await otpRecord.save();

        throw new ApiError(429, "Maximum OTP attempts exceeded");
    }

    otpRecord.attempts += 1;

    if (otpRecord.otpHash !== hashOTP(otp)) {
        if (otpRecord.attempts >= 5) {
            otpRecord.consumedAt = new Date();
        }

        await otpRecord.save();

        throw new ApiError(400, "Invalid OTP");
    }

    otpRecord.consumedAt = new Date();
    await otpRecord.save();

    return true;
};

export {
    generateOTP,
    verifyOTP
};
