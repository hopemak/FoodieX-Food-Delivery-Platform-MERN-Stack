import express from "express";
import { addFood, listFood, removeFood } from "../controllers/foodController.js";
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
const upload = multer({ storage: storage });

// Routes
foodRouter.post("/add", protect, admin, upload.single("image"), addFood);
foodRouter.get("/list", listFood);
foodRouter.post("/remove", protect, admin, removeFood);
export default foodRouter;