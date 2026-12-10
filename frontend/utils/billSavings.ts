export function estimateAnnualBillSavings(
  annualProductionKwh: number,
  annualUsageKwh: number,
  electricityRateNzdKwh: number,
  selfConsumptionPercent: number,
) {
  const values = [
    annualProductionKwh,
    annualUsageKwh,
    electricityRateNzdKwh,
    selfConsumptionPercent,
  ];
  if (
    !values.every(Number.isFinite)
    || annualProductionKwh < 0
    || annualUsageKwh < 0
    || electricityRateNzdKwh <= 0
    || selfConsumptionPercent < 0
    || selfConsumptionPercent > 100
  ) {
    throw new RangeError('Invalid inputs for annual bill savings estimate');
  }

  const solarUsedAtHome = Math.min(
    annualProductionKwh * (selfConsumptionPercent / 100),
    annualUsageKwh,
  );
  return solarUsedAtHome * electricityRateNzdKwh;
}
