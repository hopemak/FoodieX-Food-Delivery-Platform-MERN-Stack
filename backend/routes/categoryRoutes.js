import express from "express";
import { listCategories, listAllCategories, createCategory, updateCategory, deleteCategory } from "../controllers/categoryController.js";
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();
router.get("/", listCategories);                          // public: active only
router.get("/all", protect, admin, listAllCategories);   // admin: all
router.post("/", protect, admin, createCategory);
router.put("/:id", protect, admin, updateCategory);
router.delete("/:id", protect, admin, deleteCategory);

export default router;
