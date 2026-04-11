import mongoose from "mongoose";

export const connectDB = async () => {
    try {
        // This uses the URI from your .env file
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("DB Connected Successfully! ✅");
    } catch (error) {
        console.log("DB Connection Error: ", error.message);
        process.exit(1); // Stops the server if the DB fails
    }
}