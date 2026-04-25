export function sumMinorAmounts(amounts: readonly number[]): number {
  return amounts.reduce((total, amount) => {
    if (!Number.isInteger(amount)) {
      throw new Error('Money values must be integer minor units.');
    }

    return total + amount;
  }, 0);
}

export function isBalancedDebitCredit(debitTotalMinor: number, creditTotalMinor: number): boolean {
  if (!Number.isInteger(debitTotalMinor) || !Number.isInteger(creditTotalMinor)) {
    throw new Error('Ledger totals must be integer minor units.');
  }

  return debitTotalMinor === creditTotalMinor;
}

function parseNonNegativeInteger(rawValue: string | undefined, fallback: number): number {
  const parsedValue = Number.parseInt(rawValue ?? '', 10);

  if (Number.isInteger(parsedValue) && parsedValue >= 0) {
    return parsedValue;
  }

  return fallback;
}

export function getRefundWindowDays(): number {
  return parseNonNegativeInteger(process.env.REFUND_WINDOW_DAYS, 7);
}

export function getRefundConsumptionLimitPercent(): number {
  const value = parseNonNegativeInteger(process.env.REFUND_CONSUMPTION_LIMIT_PERCENT, 25);
  return Math.min(100, value);
}

export function getPayoutHoldDays(): number {
  return parseNonNegativeInteger(process.env.PAYOUT_HOLD_DAYS, 14);
}

export function calculatePayoutHoldReleaseDate(capturedAt: Date, holdDays: number): Date {
  if (!Number.isInteger(holdDays) || holdDays < 0) {
    throw new Error('Hold days must be a non-negative integer.');
  }

  const releaseDate = new Date(capturedAt);
  releaseDate.setDate(releaseDate.getDate() + holdDays);
  return releaseDate;
}

export function isPayoutEligible(capturedAt: Date, holdDays: number, now = new Date()): boolean {
  return now >= calculatePayoutHoldReleaseDate(capturedAt, holdDays);
}

export function formatIqdMinor(amountMinor: number, locale = 'en'): string {
  if (!Number.isInteger(amountMinor)) {
    throw new Error('Money values must be integer minor units.');
  }

  return `IQD ${new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(amountMinor)}`;
}
