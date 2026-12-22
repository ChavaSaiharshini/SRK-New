const mongoose = require("mongoose");

const electricityBillSchema = new mongoose.Schema(
  {
    // Link to an officially registered customer, when applicable
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: function () {
        return !this.websiteEnquiry;
      },
    },

    // Link to a website enquiry, when applicable
    websiteEnquiry: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WebsiteEnquiry",
      required: function () {
        return !this.customer;
      },
    },

    originalName: {
      type: String,
      required: true,
    },

    fileName: {
      type: String,
      required: true,
    },

    filePath: {
      type: String,
      required: true,
    },

    fileType: {
      type: String,
      required: true,
    },

    fileSize: {
      type: Number,
      required: true,
    },

    extractedText: {
      type: String,
      default: "",
    },

    parsedBill: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    aiAnalysis: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    solarRecommendation: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    status: {
      type: String,
      enum: ["Uploaded", "Processing", "Processed", "Failed"],
      default: "Uploaded",
    },
  },
  {
    timestamps: true,
  }
);

// Ensure every bill belongs to exactly one record.
electricityBillSchema.pre("validate", function () {
  const hasCustomer = Boolean(this.customer);
  const hasWebsiteEnquiry = Boolean(this.websiteEnquiry);

  if (hasCustomer === hasWebsiteEnquiry) {
    this.invalidate(
      "customer",
      "An electricity bill must belong to exactly one customer or website enquiry."
    );
  }
});

const ElectricityBill = mongoose.model(
  "ElectricityBill",
  electricityBillSchema
);

module.exports = ElectricityBill;