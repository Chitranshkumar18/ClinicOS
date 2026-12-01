import crypto from "crypto";
import OTP from "../models/OTP.js";
import ApiError from "../utils/ApiError.js";

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const OTP_RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const MAX_OTP_ATTEMPTS = 5;

const hashOTP = (otp) => {
    return crypto
        .createHash("sha256")
        .update(String(otp))
        .digest("hex");
};

const timingSafeHashMatch = (hashA, hashB) => {
    const bufA = Buffer.from(hashA, "hex");
    const bufB = Buffer.from(hashB, "hex");
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
};

// Generate and store OTP with resend cooldown
const generateOTP = async (identifier, userRole, purpose, { userId = null, skipCooldown = false } = {}) => {
    const normalizedIdentifier = identifier.trim().toLowerCase();

    if (!skipCooldown) {
        const recentOtp = await OTP.findOne({
            identifier: normalizedIdentifier,
            userRole,
            purpose,
            consumedAt: null,
            lastSentAt: { $gt: new Date(Date.now() - OTP_RESEND_COOLDOWN_MS) }
        }).sort({ createdAt: -1 });

        if (recentOtp) {
            throw new ApiError(429, "Please wait 60 seconds before requesting another OTP");
        }
    }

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

    const record = await OTP.create({
        userId,
        identifier: normalizedIdentifier,
        userRole,
        purpose,
        otpHash: hashOTP(otp),
        expiresAt: new Date(Date.now() + OTP_TTL_MS),
        lastSentAt: new Date()
    });

    return { otp, expiresAt: record.expiresAt };
};

// Verify OTP (single-use, constant-time compare, attempt limit)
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

    if (otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
        otpRecord.consumedAt = new Date();
        await otpRecord.save();

        throw new ApiError(429, "Maximum OTP attempts exceeded");
    }

    otpRecord.attempts += 1;

    const incomingHash = hashOTP(otp);
    const isMatch = timingSafeHashMatch(otpRecord.otpHash, incomingHash);

    if (!isMatch) {
        if (otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
            otpRecord.consumedAt = new Date();
        }

        await otpRecord.save();

        throw new ApiError(400, "Invalid OTP");
    }

    // Consume atomically to prevent concurrent reuse
    const consumed = await OTP.findOneAndUpdate(
        {
            _id: otpRecord._id,
            consumedAt: null
        },
        {
            $set: {
                consumedAt: new Date(),
                attempts: otpRecord.attempts
            }
        },
        { new: true }
    );

    if (!consumed) {
        throw new ApiError(400, "OTP has already been used");
    }

    return consumed;
};

export {
    generateOTP,
    verifyOTP,
    hashOTP
};
