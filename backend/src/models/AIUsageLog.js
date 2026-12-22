const mongoose = require("mongoose");

const aiUsageLogSchema = new mongoose.Schema(
  {
    provider: {
      type: String,
      required: true,
      enum: ["Groq", "Gemini"],
    },

    model: {
      type: String,
      default: "Unknown",
    },

    operation: {
      type: String,
      required: true,
      default: "Electricity Bill Analysis",
    },

    promptTokens: {
      type: Number,
      default: 0,
      min: 0,
    },

    completionTokens: {
      type: Number,
      default: 0,
      min: 0,
    },

    totalTokens: {
      type: Number,
      default: 0,
      min: 0,
    },

    status: {
      type: String,
      enum: ["Success", "Failed"],
      required: true,
    },

    errorMessage: {
      type: String,
      default: "",
    },

    electricityBill: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ElectricityBill",
      default: null,
    },

    durationMs: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Improve performance when filtering usage records.
aiUsageLogSchema.index({ createdAt: -1 });
aiUsageLogSchema.index({ provider: 1, status: 1 });

const AIUsageLog = mongoose.model(
  "AIUsageLog",
  aiUsageLogSchema
);

module.exports = AIUsageLog;