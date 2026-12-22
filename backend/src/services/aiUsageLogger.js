const AIUsageLog = require("../models/AIUsageLog");

const logAIUsage = async ({
  provider,
  model,
  operation = "Electricity Bill Analysis",
  usage = {},
  status,
  errorMessage = "",
  electricityBill = null,
  durationMs = 0,
}) => {
  try {
    const normalizedProvider =
      provider === "Google Gemini" ? "Gemini" : provider;

    return await AIUsageLog.create({
      provider: normalizedProvider,
      model: model || "Unknown",
      operation,
      promptTokens: Number(usage.promptTokens) || 0,
      completionTokens: Number(usage.outputTokens) || 0,
      totalTokens: Number(usage.totalTokens) || 0,
      status,
      errorMessage,
      electricityBill,
      durationMs: Math.max(0, Number(durationMs) || 0),
    });
  } catch (error) {
    console.error("AI usage logging failed:", error.message);
    return null;
  }
};

module.exports = { logAIUsage };
