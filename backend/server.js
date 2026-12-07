import express from "express";
import cors from "cors";
import dotenv from "dotenv";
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

dotenv.config();
connectDB();

const app = express();
const port = process.env.PORT || 5000;

app.use(express.json());
app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://localhost:5176",
  ],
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
app.use("/images", express.static("uploads"));

app.get("/", (req, res) => {
  res.send("API Working");
});

app.listen(port, () => {
  console.log(`Server Started on http://localhost:${port}`);
});
