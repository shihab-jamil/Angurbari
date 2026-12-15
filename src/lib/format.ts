const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

/**
 * Convert ASCII digits in a string/number to Bengali numerals.
 */
export function toBanglaDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

/**
 * Format an amount in BDT (Bangladeshi Taka).
 * Examples:
 * - formatBDT(450) -> "৳450"
 * - formatBDT(1450) -> "৳1,450"
 * - formatBDT(1450, { bengaliDigits: true }) -> "৳১,৪৫০"
 */
export function formatBDT(
  amount: number,
  options?: { bengaliDigits?: boolean }
): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const formatted = new Intl.NumberFormat("en-IN").format(safe);
  const withSymbol = `৳${formatted}`;
  return options?.bengaliDigits ? toBanglaDigits(withSymbol) : withSymbol;
}

/**
 * Generate a human-friendly AngurBari order number like AB-4821.
 */
export function generateOrderNumber(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `AB-${num}`;
}

/**
 * Convert a title into a URL-safe lowercase slug.
 */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Format an ISO timestamp into a readable Dhaka date string.
 */
export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/**
 * Calculate discount percentage between compare_at_price and price.
 */
export function getDiscountPercent(
  price: number,
  compareAtPrice: number | null
): number | null {
  if (!compareAtPrice || compareAtPrice <= price) return null;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}
