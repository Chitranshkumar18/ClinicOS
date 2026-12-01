
import mongoose from "mongoose";

import ApiError from "../utils/ApiError.js";
import Clinic from "../models/Clinic.js";

const clinicMiddleware = async (req, res, next) => {
    try {
        const clinicId = req.user?.clinicId;

        if (!clinicId) {
            throw new ApiError(403, "Clinic access is not available");
        }

        if (!mongoose.Types.ObjectId.isValid(clinicId)) {
            throw new ApiError(400, "Invalid clinic ID");
        }

        const clinic = await Clinic.findOne({
            _id: clinicId,
            isActive: true
        });

        if (!clinic) {
            throw new ApiError(403, "Clinic is inactive or unavailable");
        }

        req.clinicId = clinic._id.toString();
        req.clinic = clinic;

        next();

    } catch (error) {
        next(error);
    }
};

export default clinicMiddleware;
