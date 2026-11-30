
import mongoose from "mongoose";
import ApiError from "../utils/ApiError.js";

const clinicMiddleware = (req, res, next) => {
    const clinicId = req.user?.clinicId;

    if (!clinicId) {
        return next(
            new ApiError(403, "Clinic access is not available")
        );
    }

    if (!mongoose.Types.ObjectId.isValid(clinicId)) {
        return next(
            new ApiError(400, "Invalid clinic ID")
        );
    }

    req.clinicId = clinicId;

    next();
};

export default clinicMiddleware;
