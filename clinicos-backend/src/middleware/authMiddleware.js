
import jwt from "jsonwebtoken";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const authMiddleware = asyncHandler(async (req, res, next) => {
    const token = req.cookies?.accessToken;

    if (!token) {
        throw new ApiError(401, "Access token is missing");
    }

    const decodedToken = jwt.verify(
        token,
        process.env.JWT_ACCESS_SECRET
    );

    req.user = decodedToken;

    next();
});

export default authMiddleware;
