import express from "express";
import { addFood, listFood, removeFood, updateFood, toggleAvailability, toggleFeatured, setStock } from "../controllers/foodController.js";
import multer from "multer";
import { protect, admin } from "../middleware/authMiddleware.js";

const foodRouter = express.Router();

// Image Storage
const storage = multer.diskStorage({
    destination: "uploads",
    filename: (req, file, cb) => {
        return cb(null, `${Date.now()}${file.originalname}`);
    }
});
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
  fileFilter: (req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPEG, PNG, WebP and GIF images are allowed."));
    }
  },
});

// Routes
foodRouter.post("/add", protect, admin, upload.single("image"), addFood);
foodRouter.get("/list", listFood);
foodRouter.post("/remove", protect, admin, removeFood);
foodRouter.post("/update", protect, admin, upload.single("image"), updateFood);
foodRouter.post("/toggle-availability", protect, admin, toggleAvailability);
foodRouter.post("/toggle-featured", protect, admin, toggleFeatured);
foodRouter.post("/set-stock", protect, admin, setStock);
export default foodRouter;