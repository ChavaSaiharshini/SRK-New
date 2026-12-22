
import fs from "fs";
import { createRequire } from "module";

import {
  analyzeElectricityBillWithAI,
  getSolarRecommendationWithAI,
} from "../services/geminiService.js";

import {
  analyzeElectricityBillWithGroq,
} from "../services/groqService.js";

import {
  calculateSolarEstimate,
} from "../services/solarCalculatorService.js";

const require = createRequire(import.meta.url);

const Customer = require("../models/Customer.js");
const WebsiteEnquiry = require("../models/WebsiteEnquiry.js");
const ElectricityBill = require("../models/ElectricityBill.js");

const { extractPdfText } = require("../services/pdfService.js");
const { parseBillDetails } = require("../services/billParserService.js");
const { logAIUsage } = require("../services/aiUsageLogger.js");

// Safely remove uploaded files.
const removeUploadedFile = (filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

// Combine regex and AI extraction results.
const mergeBillDetails = (regexBill, aiBill) => {
  const merged = {};

  const fields = [
    "customerName",
    "consumerNumber",
    "billingMonth",
    "propertyType",
    "previousReading",
    "currentReading",
    "unitsConsumed",
    "electricityCharges",
    "otherCharges",
    "totalMonthlyBill",
  ];

  fields.forEach((field) => {
    const aiValue = aiBill?.[field];
    const regexValue = regexBill?.[field];

    merged[field] =
      aiValue !== null &&
      aiValue !== undefined &&
      aiValue !== ""
        ? aiValue
        : regexValue ?? null;
  });

  merged.missingFields = fields.filter(
    (field) =>
      merged[field] === null ||
      merged[field] === undefined ||
      merged[field] === ""
  );

  merged.summary =
    aiBill?.summary ||
    "Bill information extracted using available methods.";

  return merged;
};

// Generate fallback explanation when Gemini is unavailable.
const generateFallbackExplanation = (estimate) => {
  return (
    `Based on the extracted electricity bill information, ` +
    `the preliminary recommended solar capacity is ` +
    `${estimate.recommendedCapacityKW} kW. ` +
    `The estimated monthly generation is approximately ` +
    `${estimate.estimatedMonthlyGenerationUnits} units. ` +
    `Potential monthly savings are approximately ₹` +
    `${estimate.estimatedMonthlySavings.toLocaleString("en-IN")}. ` +
    `These are preliminary estimates and are not a guaranteed quotation.`
  );
};

const uploadElectricityBill = async (req, res) => {
  try {
    const { customerId } = req.body;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload an electricity bill.",
      });
    }

    if (!customerId) {
      removeUploadedFile(req.file.path);

      return res.status(400).json({
        success: false,
        message: "Enquiry or customer ID is required.",
      });
    }

    // Find Website Enquiry first.
    const websiteEnquiry =
      await WebsiteEnquiry.findById(customerId);

    // Otherwise check Existing Customers.
    let customer = null;

    if (!websiteEnquiry) {
      customer = await Customer.findById(customerId);
    }

    if (!websiteEnquiry && !customer) {
      removeUploadedFile(req.file.path);

      return res.status(404).json({
        success: false,
        message: "Website enquiry or customer not found.",
      });
    }

    console.log(
      websiteEnquiry
        ? "Bill linked to Website Enquiry."
        : "Bill linked to Existing Customer."
    );

    let extractedText = "";
    let totalPages = 0;
    let parsedBill = null;
    let aiAnalysis = null;
    let aiError = null;
    let solarRecommendation = null;
    let solarRecommendationError = null;

    // Store AI usage records until the electricity bill is saved.
    const aiUsageRecords = [];

    // Process PDF files.
    if (req.file.mimetype === "application/pdf") {
      const pdfResult = await extractPdfText(req.file.path);

      extractedText = pdfResult.text || "";
      totalPages = pdfResult.totalPages || 0;

      // STEP 1: Extract information using regex.
      parsedBill = parseBillDetails(extractedText);

      const regexBill = parsedBill?.billDetails || {};

      // STEP 2: Attempt Groq extraction first.
      let aiBill = null;

      const groqStartedAt = Date.now();

      try {
        const aiResult =
          await analyzeElectricityBillWithGroq(extractedText);

        aiBill = aiResult.analysis;
        aiAnalysis = aiResult;

        aiUsageRecords.push({
          provider: aiResult.provider,
          model: aiResult.model,
          usage: aiResult.usage,
          status: "Success",
          operation: "Electricity Bill Extraction",
          durationMs: Date.now() - groqStartedAt,
        });

        console.log("Groq bill extraction successful.");
      } catch (groqError) {
        console.error(
          "Groq extraction failed:",
          groqError.message
        );

        aiUsageRecords.push({
          provider: "Groq",
          model: "openai/gpt-oss-120b",
          usage: {},
          status: "Failed",
          errorMessage: groqError.message,
          operation: "Electricity Bill Extraction",
          durationMs: Date.now() - groqStartedAt,
        });

        // Gemini acts as the secondary AI provider.
        const geminiStartedAt = Date.now();

        try {
          const aiResult =
            await analyzeElectricityBillWithAI(extractedText);

          aiBill = aiResult.analysis;
          aiAnalysis = aiResult;

          aiUsageRecords.push({
            provider: aiResult.provider,
            model: aiResult.model,
            usage: aiResult.usage,
            status: "Success",
            operation: "Electricity Bill Extraction",
            durationMs: Date.now() - geminiStartedAt,
          });

          console.log("Gemini bill extraction successful.");
        } catch (geminiError) {
          console.error(
            "Gemini extraction failed:",
            geminiError.message
          );

          aiUsageRecords.push({
            provider: "Google Gemini",
            model: "gemini-3.8-flash",
            usage: {},
            status: "Failed",
            errorMessage: geminiError.message,
            operation: "Electricity Bill Extraction",
            durationMs: Date.now() - geminiStartedAt,
          });

          aiError =
            "Groq and Gemini are unavailable. Available PDF extraction results will be used instead.";
        }
      }

      // STEP 3: Combine available extraction results.
      const mergedAnalysis = mergeBillDetails(
        regexBill,
        aiBill
      );

      // Keep merged information available to the frontend.
      if (aiAnalysis) {
        aiAnalysis = {
          ...aiAnalysis,
          analysis: mergedAnalysis,
        };
      } else {
        aiAnalysis = {
          success: false,
          provider: "Regex PDF Parser",
          analysis: mergedAnalysis,
        };
      }

      // STEP 4: Validate extracted electricity information.
      const units = Number(mergedAnalysis.unitsConsumed);
      const bill = Number(mergedAnalysis.totalMonthlyBill);

      if (
        Number.isFinite(units) &&
        Number.isFinite(bill) &&
        units > 0 &&
        bill > 0
      ) {
        /*
         * STEP 5: Gemini-powered solar recommendation
         * with persistent AI usage monitoring.
         */
        if (aiBill) {
          const geminiRecommendationStartedAt = Date.now();

          try {
            solarRecommendation =
              await getSolarRecommendationWithAI(
                mergedAnalysis
              );

            aiUsageRecords.push({
              provider: "Google Gemini",
              model:
                solarRecommendation?.model ||
                "gemini-3.8-flash",
              usage: solarRecommendation?.usage || {},
              status: solarRecommendation?.success
                ? "Success"
                : "Failed",
              errorMessage: solarRecommendation?.success
                ? ""
                : solarRecommendation?.message ||
                  "Gemini recommendation could not be generated.",
              operation: "Solar Recommendation",
              durationMs:
                Date.now() - geminiRecommendationStartedAt,
            });

            if (!solarRecommendation?.success) {
              solarRecommendationError =
                solarRecommendation?.message ||
                "Gemini recommendation could not be generated.";

              console.log(
                "Gemini recommendation failed. Usage recorded."
              );
            } else {
              console.log(
                "Gemini recommendation successful. Usage recorded."
              );
            }
          } catch (error) {
            console.error(
              "Gemini recommendation failed:",
              error.message
            );

            aiUsageRecords.push({
              provider: "Google Gemini",
              model: "gemini-3.8-flash",
              usage: {},
              status: "Failed",
              errorMessage: error.message,
              operation: "Solar Recommendation",
              durationMs:
                Date.now() - geminiRecommendationStartedAt,
            });

            solarRecommendationError =
              "Gemini recommendation is unavailable. Using the backend solar calculator.";
          }
        }

        /*
         * STEP 6: Independent backend calculation.
         * This works even when Gemini is unavailable.
         */
        if (!solarRecommendation?.success) {
          try {
            const solarEstimate = calculateSolarEstimate({
              unitsConsumed: units,
              totalMonthlyBill: bill,
            });

            solarRecommendation = {
              success: true,
              provider: "Backend Solar Calculator (Fallback)",
              functionCalled: "calculate_solar_estimate",
              solarEstimate,
              explanation:
                generateFallbackExplanation(solarEstimate),
              isFallback: true,
            };

            console.log(
              "Independent solar calculation completed successfully."
            );
          } catch (error) {
            console.error(
              "Backend solar calculation failed:",
              error.message
            );

            solarRecommendationError =
              "Unable to calculate a solar recommendation.";
          }
        }
      } else {
        solarRecommendationError =
          "Valid electricity units and total bill amount could not be identified. Please upload a clearer bill.";
      }
    }

    // STEP 7: Save the electricity bill.
    const billData = {
      originalName: req.file.originalname,
      fileName: req.file.filename,
      filePath: req.file.path,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
      extractedText,
      parsedBill,
      aiAnalysis,
      solarRecommendation,
      status:
        req.file.mimetype === "application/pdf"
          ? "Processed"
          : "Uploaded",
    };

    // Preserve the correct relationship.
    if (websiteEnquiry) {
      billData.websiteEnquiry = websiteEnquiry._id;
    } else {
      billData.customer = customer._id;
    }

    const electricityBill =
      await ElectricityBill.create(billData);

    // STEP 8: Save AI usage records linked to this bill.
    await Promise.all(
      aiUsageRecords.map((record) =>
        logAIUsage({
          ...record,
          electricityBill: electricityBill._id,
        })
      )
    );

    console.log(
      `AI usage records saved: ${aiUsageRecords.length}`
    );

    // STEP 9: Return results.
    return res.status(201).json({
      success: true,
      message: "Electricity bill uploaded successfully!",

      data: {
        bill: {
          _id: electricityBill._id,
          originalName: electricityBill.originalName,
          fileType: electricityBill.fileType,
          fileSize: electricityBill.fileSize,
          status: electricityBill.status,
          createdAt: electricityBill.createdAt,
        },

        linkedTo: websiteEnquiry
          ? "WebsiteEnquiry"
          : "Customer",

        extractedText,
        totalPages,
        parsedBill,
        aiAnalysis,
        aiError,
        solarRecommendation,
        solarRecommendationError,
      },
    });
  } catch (error) {
    console.error(
      "Electricity bill processing error:",
      error
    );

    if (req.file) {
      removeUploadedFile(req.file.path);
    }

    return res.status(500).json({
      success: false,
      message: "Unable to process electricity bill.",
    });
  }
};

export { uploadElectricityBill };
