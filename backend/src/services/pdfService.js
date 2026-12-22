const fs = require("fs");
const pdfParse = require("pdf-parse");

const extractPdfText = async (filePath) => {
  try {
    const pdfBuffer = fs.readFileSync(filePath);

    const pdfData = await pdfParse(pdfBuffer);

    return {
      success: true,
      text: pdfData.text.trim(),
      totalPages: pdfData.numpages,
    };
  } catch (error) {
    console.error("PDF extraction error:", error.message);

    throw new Error("Unable to extract text from the PDF.");
  }
};

module.exports = { extractPdfText };