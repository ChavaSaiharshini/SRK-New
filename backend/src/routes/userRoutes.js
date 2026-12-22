const express = require("express");
const router = express.Router();

const { createStaffAccount } = require("../controllers/userController");

const {
  protect,
  authorize,
} = require("../middlewares/authMiddleware");

// Only management can create staff accounts
router.post(
  "/staff",
  protect,
  authorize("management"),
  createStaffAccount
);

module.exports = router;