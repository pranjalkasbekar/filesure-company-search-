const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/** Formats YYYY-MM-DD into a compact readable date (e.g. 22 Jul 2023). */
export function formatIncorporatedDate(iso: string): string {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const [year, monthStr, dayStr] = parts;
  const monthIdx = Number(monthStr) - 1;
  const day = Number(dayStr);
  if (monthIdx < 0 || monthIdx > 11 || Number.isNaN(day)) return iso;
  return `${day} ${MONTHS[monthIdx]} ${year}`;
}

/** Formats INR paid-up capital in Indian units (Cr / L) for quick scanning. */
export function formatPaidUpCapital(amount: number): string {
  if (amount >= 10_000_000) {
    return `₹${(amount / 10_000_000).toFixed(2)} Cr`;
  }
  if (amount >= 100_000) {
    return `₹${(amount / 100_000).toFixed(2)} L`;
  }
  return `₹${amount.toLocaleString('en-IN')}`;
}

/** Formats exact INR amount with Indian comma grouping for title/detail view. */
export function formatExactInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
