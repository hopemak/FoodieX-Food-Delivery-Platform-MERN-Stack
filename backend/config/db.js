import mongoose from "mongoose";

// Connect with automatic retry. A failed initial connection no longer
// kills the process (which caused a crash/restart loop on Render);
// the API stays up and answers, and we keep retrying in the background.
export const connectDB = async () => {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
        console.error("MONGODB_URI is not set — check the environment variables.");
        return;
    }

    mongoose.connection.on("connected", () => console.log("DB Connected Successfully! ✅"));
    mongoose.connection.on("disconnected", () => console.warn("DB disconnected — will retry automatically"));

    const tryConnect = async () => {
        try {
            await mongoose.connect(uri, {
                serverSelectionTimeoutMS: 20000,
                connectTimeoutMS: 20000,
            });
        } catch (error) {
            console.error("DB Connection Error:", String(error?.message || error).slice(0, 300));
            console.error("Retrying in 10s...");
            setTimeout(tryConnect, 10000);
        }
    };

    await tryConnect();
}
