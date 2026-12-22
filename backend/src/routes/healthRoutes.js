const express = require("express");

const router = express.Router();

router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "SRK Solar backend is healthy!",
    data: {
      application: "SRK Solar",
      version: "1.0.0",
      status: "Operational",
    },
  });
});

module.exports = router;