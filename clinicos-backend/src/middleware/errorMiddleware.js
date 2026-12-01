import ApiError from "../utils/ApiError.js";

const errorMiddleware = (err, req, res, next) => {
    let error = err;

    if (!(error instanceof ApiError)) {
        let statusCode = error.statusCode || 500;
        let message = statusCode === 500 ? "Internal Server Error" : error.message;

        if (error.name === "CastError") {
            statusCode = 400;
            message = "Invalid identifier format";
        } else if (error.name === "ValidationError") {
            statusCode = 422;
            message = "Validation error";
        } else if (error.code === 11000) {
            statusCode = 409;
            message = "Resource already exists";
        }

        error = new ApiError(statusCode, message);
    }

    const response = {
        success: false,
        message: error.message
    };

    if (error.errors && error.errors.length > 0) {
        response.errors = error.errors;
    }

    if (process.env.NODE_ENV === "development") {
        response.stack = error.stack;
    }

    return res
        .status(error.statusCode || 500)
        .json(response);
};

export default errorMiddleware;
