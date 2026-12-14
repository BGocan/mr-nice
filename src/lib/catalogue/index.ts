import { BUSINESS } from "@/config/business";
import { fetchMockFeed } from "./mockFeed";
import type { Category, EnergyRating, Product } from "./types";

export * from "./types";
export { ALL_CATEGORIES } from "./mockFeed";

export function listProducts(now: Date = new Date()): Product[] {
  return fetchMockFeed(now);
}

export function getProduct(sku: string, now: Date = new Date()): Product | undefined {
  return fetchMockFeed(now).find((p) => p.sku === sku);
}

export function isPriceFresh(product: Product, now: Date = new Date()): boolean {
  const ageMs = now.getTime() - new Date(product.price.checkedAt).getTime();
  return ageMs <= BUSINESS.priceMaxAgeHours * 3_600_000;
}

export interface ProductFilters {
  categories?: Category[];
  brands?: string[];
  energy?: EnergyRating[];
  maxPrice?: number; // pence
  sort?: "price-asc" | "price-desc" | "energy";
}

const ENERGY_ORDER = "ABCDEFG";

export function filterProducts(products: Product[], f: ProductFilters): Product[] {
  const out = products.filter(
    (p) =>
      (!f.categories?.length || f.categories.includes(p.category)) &&
      (!f.brands?.length || f.brands.includes(p.brand)) &&
      (!f.energy?.length || (p.energyRating && f.energy.includes(p.energyRating))) &&
      (!f.maxPrice || p.listPrice <= f.maxPrice),
  );
  if (f.sort === "price-asc") out.sort((a, b) => a.listPrice - b.listPrice);
  if (f.sort === "price-desc") out.sort((a, b) => b.listPrice - a.listPrice);
  if (f.sort === "energy") out.sort((a, b) => ENERGY_ORDER.indexOf(a.energyRating ?? "Z") - ENERGY_ORDER.indexOf(b.energyRating ?? "Z"));
  return out;
}
