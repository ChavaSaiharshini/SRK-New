const express = require("express");
const router = express.Router();

const {
  createCallActivity,
  getCallActivities,
} = require("../controllers/callActivityController");

const {
  protect,
  authorize,
} = require("../middlewares/authMiddleware");

// Record a call (Call Centre only)
router.post(
  "/",
  protect,
  authorize("call_center"),
  createCallActivity
);

// View call history (Management and Call Centre)
router.get(
  "/",
  protect,
  authorize("management", "call_center"),
  getCallActivities
);

module.exports = router;