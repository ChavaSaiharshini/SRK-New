
import { useRef, useState } from "react";

const API_BASE_URL = "http://localhost:5000";

const formatCurrency = (amount) => {
  if (amount === null || amount === undefined || amount === "") {
    return "Not available";
  }

  const value = Number(amount);

  if (!Number.isFinite(value)) return "Not available";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
};

const formatFieldName = (field) => {
  const labels = {
    customerName: "Customer Name",
    consumerNumber: "Consumer Number",
    billingMonth: "Billing Month",
    propertyType: "Property Type",
    previousReading: "Previous Reading",
    currentReading: "Current Reading",
    unitsConsumed: "Units Consumed",
    electricityCharges: "Electricity Charges",
    otherCharges: "Other Charges",
    totalMonthlyBill: "Total Monthly Bill",
  };

  return labels[field] || field;
};

function BillUpload({ customerId }) {
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [resultData, setResultData] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);

  const inputRef = useRef(null);

  const handleFile = (selectedFile) => {
    setError("");
    setSuccess("");

    if (!selectedFile) return;

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setError("Please upload a PDF, JPG or PNG file.");
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("File size must be less than 10 MB.");
      return;
    }

    setFile(selectedFile);
    setResultData(null);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);

    const droppedFile = event.dataTransfer.files[0];
    handleFile(droppedFile);
  };

  const uploadBill = async () => {
    if (!customerId) {
      setError(
        "Please submit your customer enquiry above before uploading your bill."
      );
      return;
    }

    if (!file) {
      setError("Please select an electricity bill first.");
      return;
    }

    const formData = new FormData();

    formData.append("bill", file);
    formData.append("customerId", customerId);

    setUploading(true);
    setError("");
    setSuccess("");
    setResultData(null);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/electricity-bills`,
        {
          method: "POST",
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Bill upload failed.");
      }

      setSuccess("Your electricity bill was uploaded successfully.");

      setResultData(result.data || {});

      setFile(null);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    } catch (error) {
      setError(error.message || "Unable to upload electricity bill.");
    } finally {
      setUploading(false);
    }
  };

  // Backend analysis results
  const regexBillDetails = resultData?.parsedBill?.billDetails;

  const aiAnalysis = resultData?.aiAnalysis?.analysis;

  // Dynamically identify the AI provider.
  const aiProvider =
    resultData?.aiAnalysis?.provider || "AI Service";

  // Prefer AI values, with PDF extraction values as fallback.
  const billDetails = {};

  const billFields = [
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

  billFields.forEach((field) => {
    const aiValue = aiAnalysis?.[field];
    const regexValue = regexBillDetails?.[field];

    billDetails[field] =
      aiValue !== null &&
      aiValue !== undefined &&
      aiValue !== ""
        ? aiValue
        : regexValue ?? null;
  });

  const hasBillDetails = billFields.some(
    (field) =>
      billDetails[field] !== null &&
      billDetails[field] !== undefined &&
      billDetails[field] !== ""
  );

  const aiError = resultData?.aiError;

  const solarRecommendationError =
    resultData?.solarRecommendationError;

  const solarRecommendation = resultData?.solarRecommendation;

  const solarEstimate = solarRecommendation?.solarEstimate;

  const solarExplanation = solarRecommendation?.explanation;

  const missingFields =
    aiAnalysis?.missingFields ||
    resultData?.parsedBill?.missingFields ||
    [];

  const isPdf = resultData?.file?.mimetype === "application/pdf";

  return (
    <section className="bg-white rounded-2xl p-8 shadow-sm">

      {/* Upload Heading */}
      <div className="mb-7">
        <p className="text-[#B9852E] text-xs font-semibold tracking-[0.2em] uppercase">
          Step 01 · Electricity Details
        </p>

        <h2 className="text-2xl font-semibold text-[#123D32] mt-3">
          Upload your electricity bill
        </h2>

        <p className="text-[#68736E] text-sm leading-7 mt-3">
          Upload your latest electricity bill. Our AI system will
          analyse your consumption and prepare a preliminary solar
          recommendation.
        </p>
      </div>

      {/* File Upload Area */}
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition ${
          dragging
            ? "border-[#123D32] bg-green-50"
            : "border-gray-300 hover:border-[#123D32] hover:bg-[#F7F6F0]"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          className="hidden"
          onChange={(event) => handleFile(event.target.files[0])}
        />

        <div className="w-16 h-16 bg-[#EAECE5] rounded-full flex items-center justify-center mx-auto text-3xl">
          ↑
        </div>

        <h3 className="text-[#123D32] font-semibold mt-5">
          {file ? "File selected successfully" : "Drop your bill here"}
        </h3>

        <p className="text-[#68736E] text-sm mt-2">
          Or click to browse your files
        </p>

        <p className="text-gray-400 text-xs mt-5">
          PDF, JPG or PNG · Maximum 10 MB
        </p>
      </div>

      {/* Selected File */}
      {file && (
        <div className="mt-5 p-4 bg-[#EAECE5] rounded-xl flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[#123D32] font-medium text-sm truncate">
              {file.name}
            </p>

            <p className="text-[#68736E] text-xs mt-1">
              {(file.size / (1024 * 1024)).toFixed(2)} MB
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setFile(null);
              setError("");

              if (inputRef.current) {
                inputRef.current.value = "";
              }
            }}
            className="text-red-600 text-sm font-medium shrink-0"
          >
            Remove
          </button>
        </div>
      )}

      {/* Upload Error */}
      {error && (
        <p role="alert" className="text-red-600 text-sm mt-4">
          {error}
        </p>
      )}

      {/* Upload Success */}
      {success && (
        <p role="status" className="text-green-700 text-sm mt-4">
          {success}
        </p>
      )}

      {!customerId && (
        <p className="text-gray-500 text-xs mt-4">
          Submit your enquiry above before uploading your bill.
        </p>
      )}

      {/* Upload Button */}
      <button
        type="button"
        onClick={uploadBill}
        disabled={!file || !customerId || uploading}
        className="w-full mt-6 bg-[#123D32] text-white py-4 rounded-full font-semibold hover:bg-[#092B24] transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {uploading ? "Processing Your Bill..." : "Analyse Electricity Bill →"}
      </button>

      {/* RESULTS */}
      {resultData && (
        <div className="mt-12 space-y-8">

          {/* Results Heading */}
          <div className="border-t border-gray-200 pt-8">
            <p className="text-[#B9852E] text-xs font-semibold tracking-[0.2em] uppercase">
              SRK Solar Intelligence
            </p>

            <h2 className="text-3xl font-semibold text-[#123D32] mt-3">
              Your Solar Assessment
            </h2>

            <p className="text-[#68736E] text-sm mt-3 leading-7">
              Your electricity bill upload is complete. Here are the
              results available from our analysis.
            </p>
          </div>

          {/* Analysis Status */}
          {aiError && (
            <div className="border border-[#E8DFC9] bg-[#FCFAF4] rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-[#123D32] font-semibold text-lg">
                  Analysis Status
                </h3>

                <span className="text-xs font-semibold bg-amber-100 text-amber-800 px-3 py-2 rounded-full">
                  AI Analysis Fallback
                </span>
              </div>

              <p className="text-[#68736E] text-sm leading-7 mt-3">
                The AI providers could not complete their analysis.
                However, SRK Solar successfully used the available PDF
                extraction results to continue processing your bill.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">

                <div className="bg-white border border-gray-200 rounded-xl p-4">
                  <p className="text-xs text-gray-500 uppercase tracking-wide">
                    Electricity bill extraction
                  </p>

                  <p className="text-green-700 font-semibold mt-2">
                    {hasBillDetails ? "Completed" : "Limited results"}
                  </p>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl p-4">
                  <p className="text-xs text-gray-500 uppercase tracking-wide">
                    Solar recommendation
                  </p>

                  <p
                    className={`font-semibold mt-2 ${
                      solarEstimate
                        ? "text-green-700"
                        : "text-amber-700"
                    }`}
                  >
                    {solarEstimate
                      ? "Generated using SRK Solar calculator"
                      : "Not available"}
                  </p>
                </div>

              </div>

              <p className="text-gray-500 text-xs leading-6 mt-4">
                Analysis status: {aiError}
              </p>
            </div>
          )}

          {/* Electricity Bill Summary */}
          {hasBillDetails && (
            <div className="bg-[#F7F6F0] rounded-2xl p-6">
              <h3 className="text-xl font-semibold text-[#123D32] mb-5">
                Electricity Bill Summary
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider">
                    Customer
                  </p>

                  <p className="text-[#123D32] font-semibold mt-2">
                    {billDetails.customerName || "Not available"}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider">
                    Consumer Number
                  </p>

                  <p className="text-[#123D32] font-semibold mt-2">
                    {billDetails.consumerNumber || "Not available"}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider">
                    Billing Month
                  </p>

                  <p className="text-[#123D32] font-semibold mt-2">
                    {billDetails.billingMonth || "Not available"}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider">
                    Property Type
                  </p>

                  <p className="text-[#123D32] font-semibold mt-2">
                    {billDetails.propertyType || "Not available"}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider">
                    Previous Reading
                  </p>

                  <p className="text-[#123D32] font-semibold mt-2">
                    {billDetails.previousReading ?? "Not available"}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider">
                    Current Reading
                  </p>

                  <p className="text-[#123D32] font-semibold mt-2">
                    {billDetails.currentReading ?? "Not available"}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider">
                    Units Consumed
                  </p>

                  <p className="text-[#123D32] font-semibold mt-2">
                    {billDetails.unitsConsumed ?? "Not available"} units
                  </p>
                </div>

                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider">
                    Electricity Charges
                  </p>

                  <p className="text-[#123D32] font-semibold mt-2">
                    {formatCurrency(billDetails.electricityCharges)}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider">
                    Other Charges
                  </p>

                  <p className="text-[#123D32] font-semibold mt-2">
                    {formatCurrency(billDetails.otherCharges)}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider">
                    Total Monthly Bill
                  </p>

                  <p className="text-[#123D32] text-xl font-bold mt-2">
                    {formatCurrency(billDetails.totalMonthlyBill)}
                  </p>
                </div>

              </div>
            </div>
          )}

          {/* Missing Information */}
          {missingFields.length > 0 && (
            <div className="border border-amber-200 bg-amber-50 rounded-2xl p-6">
              <h3 className="text-amber-900 font-semibold">
                Some Bill Information Was Not Identified
              </h3>

              <p className="text-amber-800 text-sm mt-2">
                The following information could not be identified
                confidently from the uploaded bill:
              </p>

              <div className="flex flex-wrap gap-2 mt-4">
                {missingFields.map((field) => (
                  <span
                    key={field}
                    className="bg-white border border-amber-200 text-amber-900 text-xs px-3 py-2 rounded-full"
                  >
                    {formatFieldName(field)}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* AI Analysis */}
          {aiAnalysis && !aiError && (
            <div className="bg-white border border-gray-200 rounded-2xl p-6">
              <div className="flex items-center justify-between gap-3 mb-4">
                <h3 className="text-xl font-semibold text-[#123D32]">
                  AI Bill Analysis
                </h3>

                <span className="text-xs bg-green-50 text-green-700 px-3 py-2 rounded-full">
                  AI Analysed
                </span>
              </div>

              <p className="text-[#68736E] text-sm leading-7">
                {aiAnalysis.summary ||
                  "Bill information was extracted successfully."}
              </p>

              <p className="text-gray-400 text-xs mt-5">
                Powered by {aiProvider}
              </p>
            </div>
          )}

          {/* Solar Recommendation Error */}
          {solarRecommendationError && (
            <div className="border border-amber-200 bg-amber-50 rounded-2xl p-6">
              <h3 className="text-amber-900 font-semibold">
                Solar Recommendation Unavailable
              </h3>

              <p className="text-amber-800 text-sm leading-7 mt-2">
                {solarRecommendationError}
              </p>

              <p className="text-amber-700 text-xs mt-3">
                Please check the extracted units and monthly bill
                amount before trying again.
              </p>
            </div>
          )}

          {/* Solar Recommendation */}
          {solarEstimate && (
            <div className="bg-[#123D32] text-white rounded-2xl p-7">

              <p className="text-[#D9BD7C] text-xs font-semibold tracking-[0.2em] uppercase">
                Recommended Solar Solution
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
                <h3 className="text-2xl font-semibold">
                  Your Solar Recommendation
                </h3>

                {solarRecommendation?.isFallback && (
                  <span className="text-xs font-semibold bg-white/15 text-white px-3 py-2 rounded-full">
                    SRK Solar Calculation Engine
                  </span>
                )}

                {!solarRecommendation?.isFallback &&
                  solarRecommendation && (
                    <span className="text-xs font-semibold bg-white/15 text-white px-3 py-2 rounded-full">
                      AI-assisted recommendation
                    </span>
                  )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-8">

                <div className="bg-white/10 rounded-xl p-5">
                  <p className="text-green-100 text-xs">
                    Recommended System Size
                  </p>

                  <p className="text-4xl font-bold mt-3">
                    {solarEstimate.recommendedCapacityKW} kW
                  </p>
                </div>

                <div className="bg-white/10 rounded-xl p-5">
                  <p className="text-green-100 text-xs">
                    Estimated Monthly Generation
                  </p>

                  <p className="text-4xl font-bold mt-3">
                    {solarEstimate.estimatedMonthlyGenerationUnits}
                  </p>

                  <p className="text-green-100 text-xs mt-2">
                    Units per month
                  </p>
                </div>

              </div>

              <div className="mt-8 border-t border-white/20 pt-6">
                <h4 className="text-[#D9BD7C] text-sm font-semibold">
                  Estimated Financial Benefits
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5">

                  <div>
                    <p className="text-green-100 text-xs">
                      Estimated Monthly Savings
                    </p>

                    <p className="text-2xl font-bold mt-2">
                      {formatCurrency(
                        solarEstimate.estimatedMonthlySavings
                      )}
                    </p>
                  </div>

                  <div>
                    <p className="text-green-100 text-xs">
                      Estimated Annual Savings
                    </p>

                    <p className="text-2xl font-bold mt-2">
                      {formatCurrency(
                        solarEstimate.estimatedAnnualSavings
                      )}
                    </p>
                  </div>

                </div>
              </div>

            </div>
          )}

          {/* AI Explanation */}
          {solarExplanation && (
            <div className="bg-[#F7F6F0] rounded-2xl p-6">
              <h3 className="text-xl font-semibold text-[#123D32] mb-4">
                Understanding Your Recommendation
              </h3>

              <p className="text-[#68736E] text-sm leading-8 whitespace-pre-line">
                {solarExplanation
                  .replace(/\*\*/g, "")
                  .replace(/\*/g, "")
                  .replace(/^---$/gm, "")}
              </p>
            </div>
          )}

          {/* Assumptions */}
          {solarEstimate?.assumptions && (
            <div className="border border-[#E8DFC9] bg-[#FCFAF4] rounded-2xl p-6">
              <h3 className="text-[#123D32] font-semibold">
                Important Information
              </h3>

              <p className="text-[#68736E] text-sm leading-7 mt-3">
                {solarEstimate.assumptions.note}
              </p>

              <p className="text-gray-500 text-xs mt-4">
                Actual solar generation and savings depend on site
                conditions, roof orientation, shading, electricity
                tariffs, system design and applicable utility rules.
              </p>
            </div>
          )}

          {/* Image Analysis Notice */}
          {!isPdf && !aiAnalysis && !aiError && (
            <div className="border border-blue-200 bg-blue-50 rounded-2xl p-6">
              <h3 className="text-blue-900 font-semibold">
                Image Uploaded Successfully
              </h3>

              <p className="text-blue-800 text-sm leading-7 mt-2">
                Your bill image has been stored successfully. AI
                extraction for JPG and PNG electricity bills is not
                available yet.
              </p>
            </div>
          )}

          {/* No Results */}
          {!hasBillDetails &&
            !aiAnalysis &&
            !aiError &&
            !solarEstimate &&
            !solarRecommendationError && (
              <div className="border border-gray-200 bg-gray-50 rounded-2xl p-6">
                <h3 className="text-[#123D32] font-semibold">
                  Analysis Results Not Available
                </h3>

                <p className="text-[#68736E] text-sm leading-7 mt-2">
                  Your bill was uploaded, but we could not retrieve
                  analysis information. Please try another bill.
                </p>
              </div>
            )}

        </div>
      )}

      <p className="text-gray-400 text-xs leading-6 mt-8">
        Your bill contains personal information. Upload it only when
        you're comfortable sharing it with SRK Solar.
      </p>

    </section>
  );
}

export default BillUpload;
