import ApiError from "../utils/ApiError.js";

const roleMiddleware = (...allowedRoles) => {
    const normalizedAllowed = allowedRoles.map((r) => String(r).toLowerCase());

    return (req, res, next) => {
        if (!req.user) {
            return next(new ApiError(401, "Authentication required"));
        }

        const currentRole = String(req.user.role || "").toLowerCase();

        if (!normalizedAllowed.includes(currentRole)) {
            return next(
                new ApiError(403, "You are not allowed to access this resource")
            );
        }

        next();
    };
};

export default roleMiddleware;
