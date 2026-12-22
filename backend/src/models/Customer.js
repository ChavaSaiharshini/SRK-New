const mongoose = require("mongoose");

// Installation details
const installationSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: [
        "Not Started",
        "Site Survey",
        "Quotation Approved",
        "Installation Scheduled",
        "Installation In Progress",
        "Installed",
        "Net Metering Pending",
        "Completed",
      ],
      default: "Not Started",
    },

    systemCapacity: {
      type: Number,
      min: 0,
      default: null,
    },

    panelBrand: {
      type: String,
      trim: true,
      default: "",
    },

    inverterBrand: {
      type: String,
      trim: true,
      default: "",
    },

    installationDate: {
      type: Date,
      default: null,
    },

    completionDate: {
      type: Date,
      default: null,
    },

    netMeteringStatus: {
      type: String,
      enum: ["Not Applied", "Applied", "Approved", "Installed"],
      default: "Not Applied",
    },

    subsidyStatus: {
      type: String,
      enum: ["Not Applicable", "Not Applied", "Applied", "Approved", "Received"],
      default: "Not Applied",
    },

    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: false }
);

// Payment details
const paymentSchema = new mongoose.Schema(
  {
    totalAmount: {
      type: Number,
      min: 0,
      default: 0,
    },

    amountPaid: {
      type: Number,
      min: 0,
      default: 0,
    },

    paymentMethod: {
      type: String,
      enum: ["Cash", "UPI", "Bank Transfer", "Loan", "Other"],
      default: "Other",
    },

    paymentStatus: {
      type: String,
      enum: ["Pending", "Partially Paid", "Paid"],
      default: "Pending",
    },

    lastPaymentDate: {
      type: Date,
      default: null,
    },

    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: false }
);

// Individual service request records
const serviceRequestSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      trim: true,
      required: true,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    status: {
      type: String,
      enum: ["Open", "In Progress", "Resolved", "Closed"],
      default: "Open",
    },

    requestedDate: {
      type: Date,
      default: Date.now,
    },

    resolvedDate: {
      type: Date,
      default: null,
    },

    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      required: true,
    },

    phone: {
      type: String,
      trim: true,
      required: true,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },

    propertyType: {
      type: String,
      trim: true,
      default: "",
    },

    monthlyBill: {
      type: Number,
      min: 0,
      default: null,
    },

    location: {
      type: String,
      trim: true,
      default: "",
    },

    status: {
      type: String,
      enum: ["New", "Contacted", "Interested", "Converted", "Rejected"],
      default: "Converted",
    },

    source: {
      type: String,
      trim: true,
      lowercase: true,
      default: "direct",
      required: true,
    },

    isOfficialCustomer: {
      type: Boolean,
      default: true,
    },

    originalData: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    importBatchId: {
      type: String,
      default: null,
    },

    importedAt: {
      type: Date,
      default: null,
    },

    // Solar installation information
    installation: {
      type: installationSchema,
      default: () => ({}),
    },

    // Customer payment information
    payment: {
      type: paymentSchema,
      default: () => ({}),
    },

    // Customer service history
    serviceRequests: {
      type: [serviceRequestSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const Customer = mongoose.model("Customer", customerSchema);

module.exports = Customer;