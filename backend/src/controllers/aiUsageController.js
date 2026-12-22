const AIUsageLog = require("../models/AIUsageLog");

// GET /api/ai-usage/report
// Management-only AI usage monitoring report.
const getAIUsageReport = async (req, res, next) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const [
      overall,
      providerStats,
      operationStats,
      statusStats,
      dailyStats,
      recentActivity,
    ] = await Promise.all([
      // Overall AI usage statistics.
      AIUsageLog.aggregate([
        {
          $group: {
            _id: null,
            totalRequests: { $sum: 1 },
            successfulRequests: {
              $sum: {
                $cond: [{ $eq: ["$status", "Success"] }, 1, 0],
              },
            },
            failedRequests: {
              $sum: {
                $cond: [{ $eq: ["$status", "Failed"] }, 1, 0],
              },
            },
            totalPromptTokens: { $sum: "$promptTokens" },
            totalCompletionTokens: { $sum: "$completionTokens" },
            totalTokens: { $sum: "$totalTokens" },
            averageDurationMs: { $avg: "$durationMs" },
          },
        },
      ]),

      // Provider-wise statistics.
      AIUsageLog.aggregate([
        {
          $group: {
            _id: "$provider",
            totalRequests: { $sum: 1 },
            successfulRequests: {
              $sum: {
                $cond: [{ $eq: ["$status", "Success"] }, 1, 0],
              },
            },
            failedRequests: {
              $sum: {
                $cond: [{ $eq: ["$status", "Failed"] }, 1, 0],
              },
            },
            totalTokens: { $sum: "$totalTokens" },
            averageDurationMs: { $avg: "$durationMs" },
          },
        },
        { $sort: { totalRequests: -1 } },
      ]),

      // Operation-wise statistics.
      AIUsageLog.aggregate([
        {
          $group: {
            _id: "$operation",
            totalRequests: { $sum: 1 },
            totalTokens: { $sum: "$totalTokens" },
          },
        },
        { $sort: { totalRequests: -1 } },
      ]),

      // Success and failure statistics.
      AIUsageLog.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      // Daily usage for the last seven days.
      AIUsageLog.aggregate([
        {
          $match: {
            createdAt: { $gte: sevenDaysAgo },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$createdAt",
              },
            },
            totalRequests: { $sum: 1 },
            totalTokens: { $sum: "$totalTokens" },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      // Latest 20 AI activity records.
      AIUsageLog.find()
        .sort({ createdAt: -1 })
        .limit(20)
        .select(
          "provider model operation promptTokens completionTokens totalTokens status errorMessage electricityBill durationMs createdAt"
        )
        .populate("electricityBill", "originalName")
        .lean(),
    ]);

    const summary = overall[0] || {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      totalPromptTokens: 0,
      totalCompletionTokens: 0,
      totalTokens: 0,
      averageDurationMs: 0,
    };

    const successRate =
      summary.totalRequests > 0
        ? Number(
            (
              (summary.successfulRequests / summary.totalRequests) *
              100
            ).toFixed(2)
          )
        : 0;

    return res.status(200).json({
      success: true,
      message: "AI usage report retrieved successfully.",

      data: {
        summary: {
          ...summary,
          averageDurationMs: Number(
            summary.averageDurationMs.toFixed(2)
          ),
          successRate,
        },

        providerStats,

        operationStats,

        statusStats,

        dailyStats,

        recentActivity,
      },
    });
  } catch (error) {
    console.error("AI usage report error:", error.message);
    next(error);
  }
};

module.exports = {
  getAIUsageReport,
};