export function computeDiscountPercentage(
  regularPrice?: number | null,
  discountedPrice?: number | null
): number | null {
  if (
    typeof regularPrice !== "number" ||
    typeof discountedPrice !== "number" ||
    regularPrice <= 0 ||
    discountedPrice < 0 ||
    discountedPrice >= regularPrice
  ) {
    return null;
  }
  return Math.round(((regularPrice - discountedPrice) / regularPrice) * 100);
}

export function formatCurrency(
  amount?: number | null,
  currency = "BDT"
): string {
  if (typeof amount !== "number" || Number.isNaN(amount)) {
    return "";
  }
  const symbol = currency === "BDT" ? "৳" : `${currency} `;
  return `${symbol}${amount.toLocaleString("en-US")}`;
}
