import type { Pence } from "../money";

export type Category = "fridges-freezers" | "washing-machines" | "televisions" | "small-appliances";

export const CATEGORY_LABELS: Record<Category, string> = {
  "fridges-freezers": "Fridges & freezers",
  "washing-machines": "Washing machines",
  televisions: "Televisions",
  "small-appliances": "Small appliances",
};

export interface Product {
  sku: string;
  name: string;
  brand: string;
  category: Category;
  summary: string;
  specs: string[];
  /** Supplier's current consumer list price, VAT inclusive. */
  listPrice: Pence;
  /** Where the price came from, e.g. "mock-feed" or "supplier-price-list". */
  priceSource: string;
  /** ISO timestamp of when the price was last confirmed. */
  priceCheckedAt: string;
}
