const PLATFORM_COMMISSION_BPS = 3000;
const BPS_DENOMINATOR = 10_000;

function assertMinorAmount(amountMinor: number): void {
  if (!Number.isInteger(amountMinor) || amountMinor < 0) {
    throw new Error('Money values must be non-negative integer minor units.');
  }
}

export function calculatePlatformCommission(amountMinor: number, basisPoints = PLATFORM_COMMISSION_BPS): number {
  assertMinorAmount(amountMinor);
  if (!Number.isInteger(basisPoints) || basisPoints < 0 || basisPoints > BPS_DENOMINATOR) {
    throw new Error('Commission basis points must be between 0 and 10000.');
  }

  return Math.floor((amountMinor * basisPoints) / BPS_DENOMINATOR);
}

export function calculateInstructorShare(amountMinor: number, commissionMinor = calculatePlatformCommission(amountMinor)): number {
  assertMinorAmount(amountMinor);
  assertMinorAmount(commissionMinor);

  if (commissionMinor > amountMinor) {
    throw new Error('Commission cannot exceed the gross amount.');
  }

  return amountMinor - commissionMinor;
}

export function splitRevenueMinor(amountMinor: number) {
  const platformCommissionMinor = calculatePlatformCommission(amountMinor);
  const instructorShareMinor = calculateInstructorShare(amountMinor, platformCommissionMinor);

  return {
    amountMinor,
    platformCommissionMinor,
    instructorShareMinor
  };
}
