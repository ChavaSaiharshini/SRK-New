const MONTHLY_GENERATION_PER_KW = 120;

// Preliminary estimation assumptions.
// These should eventually be replaced with verified local data.
const BILL_SAVINGS_FACTOR = 0.75;

export const calculateSolarEstimate = ({
  unitsConsumed,
  totalMonthlyBill,
}) => {
  const units = Number(unitsConsumed);
  const bill = Number(totalMonthlyBill);

  if (
    !Number.isFinite(units) ||
    !Number.isFinite(bill) ||
    units <= 0 ||
    bill <= 0
  ) {
    throw new Error(
      "Valid electricity units and monthly bill amount are required."
    );
  }

  // Estimate system capacity and round up to the nearest 0.5 kW.
  const requiredCapacity = units / MONTHLY_GENERATION_PER_KW;

  const recommendedCapacity =
    Math.ceil(requiredCapacity * 2) / 2;

  // Estimated monthly solar generation.
  const estimatedMonthlyGeneration =
    recommendedCapacity * MONTHLY_GENERATION_PER_KW;

  // Effective average bill amount per unit.
  const averageCostPerUnit = bill / units;

  // Limit savings to the customer's current bill.
  const estimatedMonthlySavings = Math.min(
    bill,
    estimatedMonthlyGeneration *
      averageCostPerUnit *
      BILL_SAVINGS_FACTOR
  );

  const estimatedAnnualSavings =
    estimatedMonthlySavings * 12;

  return {
    recommendedCapacityKW: Number(
      recommendedCapacity.toFixed(2)
    ),

    estimatedMonthlyGenerationUnits: Math.round(
      estimatedMonthlyGeneration
    ),

    currentMonthlyBill: Number(bill.toFixed(2)),

    estimatedMonthlySavings: Number(
      estimatedMonthlySavings.toFixed(2)
    ),

    estimatedAnnualSavings: Number(
      estimatedAnnualSavings.toFixed(2)
    ),

    estimatedInstallationCost: null,
    estimatedPaybackYears: null,

    assumptions: {
      monthlyGenerationPerKW: MONTHLY_GENERATION_PER_KW,
      estimatedSavingsFactor: BILL_SAVINGS_FACTOR,
      note: "Preliminary estimate only. Actual generation and savings depend on location, roof orientation, shading, tariff, system design and applicable utility rules.",
    },
  };
};