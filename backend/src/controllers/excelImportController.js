const XLSX = require("xlsx");
const crypto = require("crypto");
const Lead = require("../models/Lead");

const normalizeHeader = (value) => {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
};

const findColumn = (headers, aliases) => {
  const normalizedAliases = aliases.map(normalizeHeader);

  return headers.find((header) =>
    normalizedAliases.includes(normalizeHeader(header))
  );
};

const toStringValue = (value) => {
  if (value === null || value === undefined) return "";
  return String(value).trim();
};

const toNumberValue = (value) => {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const cleaned = String(value).replace(/[₹,\s]/g, "");
  const number = Number(cleaned);

  return Number.isFinite(number) && number >= 0 ? number : null;
};

// Import Excel records as PROSPECT LEADS, never as actual customers.
const importCustomersFromExcel = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload an Excel file.",
      });
    }

    const workbook = XLSX.read(req.file.buffer, {
      type: "buffer",
      cellDates: true,
    });

    if (!workbook.SheetNames.length) {
      return res.status(400).json({
        success: false,
        message: "No worksheets found in the Excel file.",
      });
    }

    const batchId = crypto.randomUUID();
    const leadsToImport = [];
    const sheetSummary = [];

    const aliases = {
      name: [
        "name",
        "customer name",
        "full name",
        "application name",
        "consumer name",
        "applicant name",
      ],

      phone: [
        "phone",
        "phone number",
        "mobile",
        "mobile number",
        "contact number",
        "mobile no",
        "telephone",
      ],

      email: [
        "email",
        "email address",
        "mail id",
      ],

      propertyType: [
        "property type",
        "property",
        "category",
        "category name",
        "consumer category",
      ],

      monthlyBill: [
        "monthly bill",
        "bill amount",
        "electricity bill",
        "monthly electricity bill",
        "total bill",
      ],
    };

    const locationAliases = [
      "location",
      "address",
      "consumer address",
      "city",
      "city name",
      "district",
      "district name",
      "village",
      "village name",
    ].map(normalizeHeader);

    for (const sheetName of workbook.SheetNames) {
      const worksheet = workbook.Sheets[sheetName];

      const rows = XLSX.utils.sheet_to_json(worksheet, {
        defval: "",
        raw: false,
      });

      if (!rows.length) continue;

      const headers = Object.keys(rows[0]);
      const columns = {};

      Object.keys(aliases).forEach((field) => {
        columns[field] = findColumn(headers, aliases[field]);
      });

      let sheetImported = 0;

      rows.forEach((row, index) => {
        const hasData = Object.values(row).some(
          (value) => toStringValue(value) !== ""
        );

        if (!hasData) return;

        const getField = (field) => {
          const column = columns[field];
          return column ? row[column] : "";
        };

        const name = toStringValue(getField("name"));
        const phone = toStringValue(getField("phone"));
        const email = toStringValue(getField("email")).toLowerCase();
        const propertyType = toStringValue(getField("propertyType"));
        const monthlyBill = toNumberValue(getField("monthlyBill"));

        // Recognize location columns regardless of spaces or punctuation.
        const locationParts = [];

        headers.forEach((header) => {
          if (
            locationAliases.includes(normalizeHeader(header)) &&
            toStringValue(row[header])
          ) {
            locationParts.push(toStringValue(row[header]));
          }
        });

        const location = [...new Set(locationParts)].join(", ");

        // Preserve all original Excel columns.
        const originalData = {};

        headers.forEach((header) => {
          originalData[header] = row[header];
        });

        leadsToImport.push({
          name: name || `Imported Prospect ${index + 1}`,
          phone,
          email,
          propertyType,
          monthlyBill,
          location,
          originalData,
          importBatchId: batchId,
          importedAt: new Date(),
          status: "New",
          assignedTo: null,
          convertedCustomer: null,
        });

        sheetImported++;
      });

      sheetSummary.push({
        sheetName,
        recordsFound: rows.length,
        recordsPrepared: sheetImported,
        detectedColumns: columns,
      });
    }

    if (!leadsToImport.length) {
      return res.status(400).json({
        success: false,
        message: "No prospect records were found in the workbook.",
      });
    }

    // Save records ONLY in the leads collection.
    const batchSize = 1000;
    let importedCount = 0;

    for (let i = 0; i < leadsToImport.length; i += batchSize) {
      const batch = leadsToImport.slice(i, i + batchSize);

      const savedLeads = await Lead.insertMany(batch, {
        ordered: true,
      });

      importedCount += savedLeads.length;
    }

    return res.status(201).json({
      success: true,
      message: "Excel prospect list imported successfully.",
      recordType: "lead",
      note: "These records are prospects, not actual SRK Solar customers.",
      batchId,
      importedCount,
      sheetsProcessed: sheetSummary.length,
      sheetSummary,
    });
  } catch (error) {
    console.error("Excel lead import error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to import the Excel prospect list.",
    });
  }
};

module.exports = {
  importCustomersFromExcel,
};