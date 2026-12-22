const express = require("express");

const {
  getCustomerReport,
} = require("../controllers/postgresController");

const {
  protect,
  authorize,
} = require("../middlewares/authMiddleware");

const router = express.Router();

// Management-only PostgreSQL customer report
router.get(
  "/customer-report",
  protect,
  authorize("management"),
  getCustomerReport
);

module.exports = router;