/**
 * Supplier naming switch.
 *
 * Default: neutral "high-street price" copy and no supplier branding.
 * Set NEXT_PUBLIC_SUPPLIER_BRANDING=on (and redeploy) ONLY once written
 * resale and naming approval from the supplier is confirmed.
 */
const enabled = process.env.NEXT_PUBLIC_SUPPLIER_BRANDING === "on";

export const BRAND = {
  supplierBrandingEnabled: enabled,
  /** Supplier's name, used only when branding is enabled. */
  supplierName: "Currys",
  /** e.g. "Currys price" or "high-street price" */
  priceLabel: enabled ? "Currys price" : "high-street price",
  /** e.g. "the same price as Currys" or "the same price as the high street" */
  samePriceAs: enabled ? "the same price as Currys" : "the same price as the high street",
  /** Short source description shown on price stamps. */
  priceSourceLabel: enabled ? "Currys price list" : "supplier price list",
  heroTitle: enabled
    ? "Exact Currys prices. Monthly finance for real life. Zero markup."
    : "High-street prices. Monthly finance for real life. Zero markup.",
} as const;
