const multer = require("multer");
const path = require("path");

// Store uploaded Excel files temporarily in memory
const storage = multer.memoryStorage();

// Allow only Excel files
const fileFilter = (req, file, cb) => {
  const allowedExtensions = [".xlsx", ".xls"];
  const extension = path.extname(file.originalname).toLowerCase();

  if (allowedExtensions.includes(extension)) {
    return cb(null, true);
  }

  cb(new Error("Only .xlsx and .xls Excel files are allowed."));
};

// Configure Excel upload
const excelUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
});

module.exports = excelUpload;