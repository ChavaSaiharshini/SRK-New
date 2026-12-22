const express = require("express");

const {
  getAIUsageReport,
} = require("../controllers/aiUsageController");

const {
  protect,
  authorize,
} = require("../middlewares/authMiddleware");

const router = express.Router();

// Management-only AI monitoring report.
router.get(
  "/report",
  protect,
  authorize("management"),
  getAIUsageReport
);

module.exports = router;