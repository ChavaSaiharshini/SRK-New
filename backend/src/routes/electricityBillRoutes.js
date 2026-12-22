const express = require("express");
const router = express.Router();

const upload = require("../middlewares/uploadMiddleware");
const {
  uploadElectricityBill,
} = require("../controllers/electricityBillController");

// Upload an electricity bill
router.post(
  "/",
  upload.single("bill"),
  uploadElectricityBill
);

module.exports = router;