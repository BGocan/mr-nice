import { BUSINESS } from "../config";
import { fetchMockFeed } from "./mockFeed";
import type { Product } from "./types";

export * from "./types";
export { ALL_CATEGORIES } from "./mockFeed";

export function listProducts(now: Date = new Date()): Product[] {
  return fetchMockFeed(now);
}

export function getProduct(sku: string, now: Date = new Date()): Product | undefined {
  return fetchMockFeed(now).find((p) => p.sku === sku);
}

export function isPriceFresh(product: Product, now: Date = new Date()): boolean {
  const ageMs = now.getTime() - new Date(product.priceCheckedAt).getTime();
  return ageMs <= BUSINESS.priceMaxAgeHours * 3_600_000;
}
