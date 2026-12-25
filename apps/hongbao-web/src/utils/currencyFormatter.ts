interface ICurrencyFormatter {
  value: string | number | undefined;
  currencySample?: string;
}

/**
 * "2,000 MMK", "100,000 MMK" - comma-grouped in every locale, so prices read
 * the same in English and Burmese. "-" for an empty or zero value.
 */
export const currencyFormatter = ({
  value,
  currencySample = "MMK",
}: ICurrencyFormatter) => {
  if (!value) return "-";
  const num = Number(value);
  // Not a number (shouldn't happen): show it as given rather than "NaN".
  if (!Number.isFinite(num)) return `${value} ${currencySample}`;
  const result = num.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return `${result} ${currencySample}`;
};
