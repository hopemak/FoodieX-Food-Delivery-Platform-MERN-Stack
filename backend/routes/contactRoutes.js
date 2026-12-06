import express from "express";
import { createMessage, getMessages, toggleRead, deleteMessage } from "../controllers/contactController.js";
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", createMessage);
router.get("/admin/all", protect, admin, getMessages);
router.patch("/:id/read", protect, admin, toggleRead);
router.delete("/:id", protect, admin, deleteMessage);

export default router;
