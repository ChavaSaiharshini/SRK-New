const mongoose = require("mongoose");

const leadSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: "" },
    phone: { type: String, trim: true, default: "" },
    email: { type: String, trim: true, lowercase: true, default: "" },
    propertyType: { type: String, trim: true, default: "" },
    monthlyBill: { type: Number, min: 0, default: null },
    location: { type: String, trim: true, default: "" },

    originalData: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    importBatchId: { type: String, default: null },
    importedAt: { type: Date, default: Date.now },

    status: {
      type: String,
      enum: [
        "New",
        "Contacted",
        "Interested",
        "Not Interested",
        "Callback Requested",
        "Converted",
        "Rejected",
      ],
      default: "New",
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    convertedCustomer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Lead", leadSchema);