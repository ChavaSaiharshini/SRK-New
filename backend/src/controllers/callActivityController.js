const CallActivity = require("../models/CallActivity");
const Lead = require("../models/Lead");

// Record a call (Call Centre only)
const createCallActivity = async (req, res) => {
  try {
    const {
      leadId,
      callOutcome,
      customerResponse,
      notes,
      followUpDate,
    } = req.body;

    if (!leadId || !callOutcome || !customerResponse) {
      return res.status(400).json({
        success: false,
        message: "Lead, call outcome and customer response are required.",
      });
    }

    const lead = await Lead.findById(leadId);

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Excel lead not found.",
      });
    }

    if (lead.convertedCustomer) {
      return res.status(409).json({
        success: false,
        message: "This lead is already registered as a customer.",
      });
    }

    const activity = await CallActivity.create({
      lead: lead._id,
      staff: req.user.id,
      staffName: req.user.name,
      callOutcome,
      customerResponse,
      notes: notes || "",
      followUpDate: followUpDate || null,
    });

    // Update lead progress based on the prospect's response.
    const statusMap = {
      Interested: "Interested",
      "Not Interested": "Not Interested",
      "Callback Requested": "Callback Requested",
      "No Response": "Contacted",
    };

    lead.status = statusMap[customerResponse];
    await lead.save();

    return res.status(201).json({
      success: true,
      message: "Call activity recorded successfully.",
      data: activity,
    });
  } catch (error) {
    console.error("Create call activity error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to record call activity.",
    });
  }
};

// Get call history
// Management sees all calls; Call Centre sees only their own.
const getCallActivities = async (req, res) => {
  try {
    const query = {};

    if (req.user.role === "call_center") {
      query.staff = req.user.id;
    }

    const activities = await CallActivity.find(query)
      .populate("lead", "name phone email location monthlyBill status")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: activities.length,
      data: activities,
    });
  } catch (error) {
    console.error("Get call activities error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve call history.",
    });
  }
};

module.exports = {
  createCallActivity,
  getCallActivities,
};