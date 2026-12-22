const express = require("express");
const router = express.Router();

const {
  register,
  login,
  getProfile,
} = require("../controllers/authController");

const { protect } = require("../middlewares/authMiddleware");

const {
  loginLimiter,
} = require("../middlewares/rateLimitMiddleware");

// Public routes
router.post("/register", register);
router.post("/login", loginLimiter, login);

// Protected route
router.get("/profile", protect, getProfile);

module.exports = router;