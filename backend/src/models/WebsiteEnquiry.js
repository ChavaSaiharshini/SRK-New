const mongoose = require("mongoose");

const websiteEnquirySchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, required: true },
    phone: { type: String, trim: true, required: true },
    email: { type: String, trim: true, lowercase: true, default: "" },
    propertyType: { type: String, trim: true, default: "" },
    monthlyBill: { type: Number, min: 0, default: null },
    location: { type: String, trim: true, default: "" },
    status: {
      type: String,
      enum: ["New", "Contacted", "Interested", "Converted", "Rejected"],
      default: "New",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("WebsiteEnquiry", websiteEnquirySchema);