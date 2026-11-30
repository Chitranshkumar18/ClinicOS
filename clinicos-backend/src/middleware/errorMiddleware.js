
import ApiError from "../utils/ApiError.js";

const errorMiddleware = (err, req, res, next) => {
    let error = err;

    if (!(error instanceof ApiError)) {
        const statusCode = error.statusCode || 500;

        error = new ApiError(
            statusCode,
            statusCode === 500
                ? "Internal Server Error"
                : error.message
        );
    }

    const response = {
        success: false,
        message: error.message,
        errors: error.errors || []
    };

    if (process.env.NODE_ENV !== "production") {
        response.stack = error.stack;
    }

    return res
        .status(error.statusCode || 500)
        .json(response);
};

export default errorMiddleware;
