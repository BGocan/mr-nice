import type { Pence } from "../money";

export type Category = "fridges-freezers" | "washing-machines" | "cookers" | "televisions" | "home-essentials";

export const CATEGORY_LABELS: Record<Category, string> = {
  "fridges-freezers": "Fridges & freezers",
  "washing-machines": "Washing machines",
  cookers: "Cookers & ovens",
  televisions: "Televisions",
  "home-essentials": "Home essentials",
};

export type EnergyRating = "A" | "B" | "C" | "D" | "E" | "F" | "G";

/** How and when the supplier price was confirmed. Shown to customers. */
export interface PriceVerification {
  /** Where the price came from: "mock-feed" now, the supplier feed later. */
  source: "mock-feed" | "supplier-feed" | "supplier-price-list" | "manual-check";
  /** Plain-English method, e.g. "Automated price-list sync". */
  method: string;
  /** ISO timestamp the price was last confirmed. */
  checkedAt: string;
}

export interface Product {
  sku: string;
  name: string;
  brand: string;
  category: Category;
  summary: string;
  /** Supplier's current consumer list price, VAT inclusive. */
  listPrice: Pence;
  price: PriceVerification;
  energyRating?: EnergyRating;
  /** Height x width x depth in cm. */
  dimensionsCm?: { h: number; w: number; d: number };
  /** Key specs, short strings. */
  specs: string[];
  /**
   * Official image URL from the supplier/manufacturer feed. When absent, a
   * neutral category illustration is shown instead. Swap in per SKU once
   * image rights are confirmed.
   */
  imageUrl?: string;
}
