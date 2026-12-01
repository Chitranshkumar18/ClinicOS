import crypto from "crypto";
import jwt from "jsonwebtoken";

const getAccessSecret = () => {
    const secret = process.env.JWT_ACCESS_SECRET || process.env.ACCESS_TOKEN_SECRET;
    if (!secret) {
        throw new Error("JWT_ACCESS_SECRET is not configured");
    }
    return secret;
};

const getRefreshSecret = () => {
    const secret = process.env.JWT_REFRESH_SECRET || process.env.REFRESH_TOKEN_SECRET;
    if (!secret) {
        throw new Error("JWT_REFRESH_SECRET is not configured");
    }
    return secret;
};

const generateAccessToken = (payload) => {
    return jwt.sign(payload, getAccessSecret(), {
        expiresIn: process.env.ACCESS_TOKEN_EXPIRY || process.env.ACCESS_TOKEN_EXPIRES_IN || "15m"
    });
};

const generateRefreshToken = (payload) => {
    return jwt.sign(payload, getRefreshSecret(), {
        expiresIn: process.env.REFRESH_TOKEN_EXPIRY || process.env.REFRESH_TOKEN_EXPIRES_IN || "7d"
    });
};

const verifyAccessToken = (token) => {
    return jwt.verify(token, getAccessSecret());
};

const verifyRefreshToken = (token) => {
    return jwt.verify(token, getRefreshSecret());
};

const getBaseCookieOptions = () => {
    const isProd = process.env.NODE_ENV === "production";
    const options = {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? "none" : "lax"
    };

    if (process.env.COOKIE_DOMAIN) {
        options.domain = process.env.COOKIE_DOMAIN;
    }

    return options;
};

const setAuthCookies = (res, { accessToken, refreshToken }) => {
    const base = getBaseCookieOptions();
    const csrfToken = crypto.randomBytes(24).toString("hex");

    res.cookie("accessToken", accessToken, {
        ...base,
        path: "/",
        maxAge: 15 * 60 * 1000
    });

    res.cookie("refreshToken", refreshToken, {
        ...base,
        path: "/api/v1/auth",
        maxAge: 7 * 24 * 60 * 60 * 1000
    });

    // Double-submit CSRF token cookie (HttpOnly so XSS cannot read, paired with header value returned in response)
    res.cookie("csrfToken", csrfToken, {
        ...base,
        path: "/",
        maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.setHeader("X-CSRF-Token", csrfToken);
    return csrfToken;
};

const clearAuthCookies = (res) => {
    const base = getBaseCookieOptions();
    res.clearCookie("accessToken", { ...base, path: "/" });
    res.clearCookie("refreshToken", { ...base, path: "/api/v1/auth" });
    res.clearCookie("csrfToken", { ...base, path: "/" });
};

export {
    generateAccessToken,
    generateRefreshToken,
    verifyAccessToken,
    verifyRefreshToken,
    getBaseCookieOptions,
    setAuthCookies,
    clearAuthCookies
};
