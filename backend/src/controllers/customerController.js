const WebsiteEnquiry = require("../models/WebsiteEnquiry");

// Create a new website quotation enquiry
const createCustomer = async (req, res) => {
  try {
    const {
      name,
      phone,
      email,
      propertyType,
      monthlyBill,
      location,
    } = req.body;

    // Validate required fields
    if (
      !name ||
      !phone ||
      !propertyType ||
      monthlyBill === undefined ||
      !location
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required customer details.",
      });
    }

    // Validate monthly bill
    const billAmount = Number(monthlyBill);

    if (!Number.isFinite(billAmount) || billAmount < 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid monthly electricity bill.",
      });
    }

    // Save as a website enquiry, NOT an existing customer
    const enquiry = await WebsiteEnquiry.create({
      name,
      phone,
      email,
      propertyType,
      monthlyBill: billAmount,
      location,
      status: "New",
    });

    return res.status(201).json({
      success: true,
      message: "Quotation enquiry submitted successfully!",
      data: {
        id: enquiry._id,
        name: enquiry.name,
        email: enquiry.email,
        propertyType: enquiry.propertyType,
        monthlyBill: enquiry.monthlyBill,
        location: enquiry.location,
        status: enquiry.status,
      },
    });
  } catch (error) {
    console.error("Website enquiry creation error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit quotation enquiry.",
    });
  }
};

module.exports = {
  createCustomer,
};