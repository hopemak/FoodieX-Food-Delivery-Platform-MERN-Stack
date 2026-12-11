import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import foodRouter from "./routes/foodRoutes.js";
import userRouter from "./routes/userRoutes.js";
import orderRouter from "./routes/orderRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import favoriteRouter from "./routes/favoriteRoutes.js";
import reviewRouter from "./routes/reviewRoutes.js";
import dashboardRouter from "./routes/dashboardRoutes.js";
import contactRouter from "./routes/contactRoutes.js";
import promoRouter from "./routes/promoRoutes.js";
import settingsRouter from "./routes/settingsRoutes.js";
import categoryRouter from "./routes/categoryRoutes.js";
import addressRouter from "./routes/addressRoutes.js";
import serviceRatingRouter from "./routes/serviceRatingRoutes.js";
import waiterRouter from "./routes/waiterRoutes.js";
import tableRouter from "./routes/tableRoutes.js";
import { errorHandler } from "./middleware/errorMiddleware.js";

import { mkdirSync } from "fs";

dotenv.config();

// Warn loudly if the JWT secret is still the default placeholder
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.startsWith("change_this")) {
  console.warn("\x1b[33m⚠️  WARNING: JWT_SECRET is not set or is still the default placeholder.");
  console.warn("   Anyone can forge admin tokens. Set a strong secret in backend/.env immediately.\x1b[0m");
}

connectDB();

// Ensure uploads directory exists (required by multer in production)
try { mkdirSync("uploads", { recursive: true }); } catch {}

const app = express();
const port = process.env.PORT || 10000; // Render uses dynamic PORT env var

app.use(express.json({ limit: "10kb" }));

// Security headers
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

// Global rate limit: 200 req / 15 min per IP
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: 200,
  standardHeaders: true, legacyHeaders: false,
  message: { message: "Too many requests, please try again later." },
});
app.use(globalLimiter);

// Render sits behind a proxy: trust it so rate limits count each visitor, not the proxy
app.set("trust proxy", 1);

// Stricter limiter for auth: 30 attempts / 15 min per IP
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many attempts, please try again in 15 minutes." },
  skipSuccessfulRequests: true,
});
app.use("/api/user/login", authLimiter);
app.use("/api/user/register", authLimiter);
app.use("/api/user/forgot-password", authLimiter);

// CORS — allow local dev + production Vercel URLs from env
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5176",
  "http://10.230.12.157:5173",
  "http://10.230.12.157:5176",
  // Production URLs — set FRONTEND_URL and ADMIN_URL in Render env vars
  ...(process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : []),
  ...(process.env.ADMIN_URL    ? [process.env.ADMIN_URL]    : []),
];

app.use(cors({
  origin: (origin, cb) => {
    // Allow requests with no origin (mobile apps, curl, Postman)
    if (!origin) return cb(null, true);
    if (allowedOrigins.includes(origin)) return cb(null, true);
    // Also allow any *.vercel.app subdomain (preview deployments)
    if (/\.vercel\.app$/.test(origin)) return cb(null, true);
    cb(new Error(`CORS: origin ${origin} not allowed`));
  },
  credentials: true,
  exposedHeaders: ["Content-Type"],
}));

app.use("/api/food", foodRouter);
app.use("/api/user", userRouter);
app.use("/api/orders", orderRouter);
app.use("/api/payment", paymentRoutes);
app.use("/api/favorites", favoriteRouter);
app.use("/api/reviews", reviewRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/contact", contactRouter);
app.use("/api/promos", promoRouter);
app.use("/api/settings", settingsRouter);
app.use("/api/categories", categoryRouter);
app.use("/api/addresses", addressRouter);
app.use("/api/service-ratings", serviceRatingRouter);
app.use("/api/waiter", waiterRouter);
app.use("/api/tables", tableRouter);
// Committed images (permanent, survives deploys) take priority; user-uploaded go to /tmp/uploads
app.use("/images", express.static("public/images"));
const uploadsDir = process.env.NODE_ENV === "production" ? "/tmp/uploads" : "uploads";
app.use("/images", express.static(uploadsDir));

app.get("/", (req, res) => {
  res.json({
    status: "API Working",
    db: mongoose.connection.readyState === 1 ? "connected" : `not connected (${["disconnected", "connected", "connecting", "disconnecting"][mongoose.connection.readyState] || "unknown"})`,
    dbUriHost: (() => { try { return new URL(process.env.MONGODB_URI).hostname; } catch { return "MONGODB_URI not set"; } })(),
  });
});

app.listen(port, "0.0.0.0", () => {
  console.log(`Server Started on port ${port}`);
});

app.use(errorHandler);
