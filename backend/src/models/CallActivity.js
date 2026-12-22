const mongoose = require("mongoose");

const callActivitySchema = new mongoose.Schema(
  {
    lead: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lead",
      required: true,
    },

    staff: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    staffName: {
      type: String,
      required: true,
    },

    callOutcome: {
      type: String,
      enum: [
        "Answered",
        "Not Answered",
        "Busy",
        "Switched Off",
        "Wrong Number",
      ],
      required: true,
    },

    customerResponse: {
      type: String,
      enum: [
        "Interested",
        "Not Interested",
        "Callback Requested",
        "No Response",
      ],
      required: true,
    },

    notes: {
      type: String,
      trim: true,
      default: "",
    },

    followUpDate: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("CallActivity", callActivitySchema);