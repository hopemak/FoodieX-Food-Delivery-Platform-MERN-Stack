// Global error handler — registered after all routes in server.js
export const errorHandler = (err, req, res, next) => {
  // Multer: file too large
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ success: false, message: "File is too large. Maximum size is 5 MB." });
  }
  // Multer: wrong file type
  if (err.message && err.message.includes("Only JPEG")) {
    return res.status(400).json({ success: false, message: err.message });
  }
  console.error("Unhandled error:", err.message);
  res.status(err.status || 500).json({ message: err.message || "Server error" });
};
