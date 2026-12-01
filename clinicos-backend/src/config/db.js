import mongoose from "mongoose";

mongoose.set("sanitizeFilter", true);

const connectDB = async (uri = process.env.MONGODB_URI) => {
    try {
        if (!uri) {
            throw new Error("MONGODB_URI environment variable is not set");
        }

        await mongoose.connect(uri);

        console.log("MongoDB connected successfully");
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }
};

export default connectDB;
