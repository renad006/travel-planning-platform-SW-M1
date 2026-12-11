/** One cancellation tier while it is being typed. */
export interface TierRow {
  daysBefore: string;
  refundPercent: string;
}

const whole = (value: string) => /^\d+$/.test(value.trim());

/** The backend's rules (HTL-10), one message per row or null. */
export function tierErrors(rows: TierRow[]): (string | null)[] {
  return rows.map((row, index) => {
    const noDays = !row.daysBefore.trim();
    const noRefund = !row.refundPercent.trim();
    if (noDays && noRefund) return "Fill in or remove this tier.";
    if (noDays) return "Enter the number of days.";
    if (noRefund) return "Enter the refund percent.";
    if (!whole(row.daysBefore)) return "Days must be a whole number, 0 or more.";
    if (!whole(row.refundPercent) || Number(row.refundPercent) > 100) return "Refund must be a whole number from 0 to 100.";
    if (rows.some((other, i) => i < index && whole(other.daysBefore) && Number(other.daysBefore) === Number(row.daysBefore)))
      return "Another tier already uses this number of days.";
    return null;
  });
}
