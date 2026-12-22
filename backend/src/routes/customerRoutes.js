const express = require("express");
const router = express.Router();

// Import customer controller
const customerController = require("../controllers/customerController.js");

// Create customer enquiry
router.post("/", customerController.createCustomer);

module.exports = router;