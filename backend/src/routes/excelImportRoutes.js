const express = require("express");
const router = express.Router();

const { protect, authorize } = require("../middlewares/authMiddleware");
const excelUpload = require("../middlewares/excelUploadMiddleware");

const {
  importCustomersFromExcel,
} = require("../controllers/excelImportController");

// Only authenticated Management users can import Excel files
router.post(
  "/",
  protect,
  authorize("management"),
  excelUpload.single("file"),
  importCustomersFromExcel
);

module.exports = router;