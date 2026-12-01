import ApiError from "../utils/ApiError.js";

const permissionMiddleware = (permissionKey) => {
    return (req, res, next) => {
        if (!req.user) {
            return next(new ApiError(401, "Authentication required"));
        }

        if (req.user.role === "Doctor") {
            return next();
        }

        if (req.user.role === "Receptionist") {
            if (!req.user.permissions || req.user.permissions[permissionKey] !== true) {
                return next(
                    new ApiError(403, `Missing required receptionist permission: ${permissionKey}`)
                );
            }
            return next();
        }

        return next(new ApiError(403, "You are not allowed to access this resource"));
    };
};

export default permissionMiddleware;
