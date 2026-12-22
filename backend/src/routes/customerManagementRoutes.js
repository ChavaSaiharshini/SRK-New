const express = require("express");
const router = express.Router();

const {
  getAllCustomers,
  getCustomerById,
  getOfficialCustomerProfile,
  updateCustomerProfile,
  updateInstallation,
  updatePayment,
  addServiceRequest,
  updateServiceRequest,
  updateCustomerStatus,
  deleteCustomer,
  createCustomer,
  registerWebsiteEnquiry,
  registerExcelLead,
} = require("../controllers/customerManagementController");

const {
  protect,
  authorize,
} = require("../middlewares/authMiddleware");

// View records
router.get(
  "/",
  protect,
  authorize("management", "call_center"),
  getAllCustomers
);

// Add customer manually
router.post(
  "/customers",
  protect,
  authorize("management"),
  createCustomer
);

// Register website enquiry
router.post(
  "/website/:id/register",
  protect,
  authorize("management"),
  registerWebsiteEnquiry
);

// Register Excel lead
router.post(
  "/leads/:id/register",
  protect,
  authorize("management"),
  registerExcelLead
);

// Get complete official customer profile
router.get(
  "/customers/:id/profile",
  protect,
  authorize("management"),
  getOfficialCustomerProfile
);

// Update basic customer information
router.patch(
  "/customers/:id/profile",
  protect,
  authorize("management"),
  updateCustomerProfile
);

// Update installation details
router.patch(
  "/customers/:id/installation",
  protect,
  authorize("management"),
  updateInstallation
);

// Update payment details
router.patch(
  "/customers/:id/payment",
  protect,
  authorize("management"),
  updatePayment
);

// Add service request
router.post(
  "/customers/:id/services",
  protect,
  authorize("management"),
  addServiceRequest
);

// Update service request
router.patch(
  "/customers/:id/services/:requestId",
  protect,
  authorize("management"),
  updateServiceRequest
);

// View an individual record
router.get(
  "/:id",
  protect,
  authorize("management", "call_center"),
  getCustomerById
);

// Update website enquiry status
router.patch(
  "/:id/status",
  protect,
  authorize("management"),
  updateCustomerStatus
);

// Delete website enquiry
router.delete(
  "/:id",
  protect,
  authorize("management"),
  deleteCustomer
);

module.exports = router;