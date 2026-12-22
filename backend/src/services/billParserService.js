const parseBillDetails = (text) => {
  const extractText = (pattern) => {
    const match = text.match(pattern);
    return match ? match[1].trim() : null;
  };

  const extractNumber = (pattern) => {
    const value = extractText(pattern);

    if (!value) return null;

    const number = Number(value.replace(/,/g, ""));

    return Number.isFinite(number) ? number : null;
  };

  const billDetails = {
    customerName: extractText(/Customer Name:\s*(.+)/i),

    consumerNumber: extractText(/Consumer Number:\s*(.+)/i),

    billingMonth: extractText(/Billing Month:\s*(.+)/i),

    propertyType: extractText(/Property Type:\s*(.+)/i),

    previousReading: extractNumber(
      /Previous Reading:\s*([\d,]+)/i
    ),

    currentReading: extractNumber(
      /Current Reading:\s*([\d,]+)/i
    ),

    unitsConsumed: extractNumber(
      /Units Consumed:\s*([\d,]+)/i
    ),

    electricityCharges: extractNumber(
      /Electricity Charges:\s*Rs\.?\s*([\d,]+)/i
    ),

    otherCharges: extractNumber(
      /Other Charges:\s*Rs\.?\s*([\d,]+)/i
    ),

    totalMonthlyBill: extractNumber(
      /Total Monthly Bill:\s*Rs\.?\s*([\d,]+)/i
    ),
  };

  const missingFields = Object.entries(billDetails)
    .filter(([key, value]) => value === null)
    .map(([key]) => key);

  return {
    success: missingFields.length === 0,
    billDetails,
    missingFields,
  };
};

module.exports = { parseBillDetails };