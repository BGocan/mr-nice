import type { Category, Product } from "./types";

/**
 * MOCK price feed. Brands and prices are invented placeholders, not real
 * supplier data. Replace with a sanctioned supplier price feed once one is
 * agreed in writing. Do not scrape any retailer's website.
 */
type Row = Omit<Product, "priceSource" | "priceCheckedAt"> & { staleHours?: number };

const ROWS: Row[] = [
  { sku: "FF-1001", name: "60/40 Frost-Free Fridge Freezer, 330 L", brand: "Northwind", category: "fridges-freezers", listPrice: 49900, summary: "Tall frost-free fridge freezer with total no-frost and a door alarm.", specs: ["330 L total capacity", "Energy class E", "185 cm tall", "White"] },
  { sku: "FF-1002", name: "American-Style Fridge Freezer with Water Dispenser", brand: "Brightwell", category: "fridges-freezers", listPrice: 119900, summary: "Side-by-side fridge freezer with plumb-free water dispenser.", specs: ["562 L total capacity", "Energy class F", "Inox finish"] },
  { sku: "FF-1003", name: "Under-Counter Larder Fridge, 133 L", brand: "Northwind", category: "fridges-freezers", listPrice: 22900, summary: "Compact larder fridge that fits under a standard worktop.", specs: ["133 L capacity", "Energy class E", "85 cm tall"] },
  { sku: "WM-2001", name: "9 kg 1400 rpm Washing Machine", brand: "Aqualine", category: "washing-machines", listPrice: 37900, summary: "Quiet inverter motor with a 15-minute quick wash.", specs: ["9 kg drum", "1400 rpm spin", "Energy class A", "White"] },
  { sku: "WM-2002", name: "10 kg Steam Washing Machine", brand: "Brightwell", category: "washing-machines", listPrice: 52900, summary: "Steam refresh programme and auto-dosing detergent tank.", specs: ["10 kg drum", "1400 rpm spin", "Energy class A", "Graphite"] },
  { sku: "WM-2003", name: "8 kg Washer Dryer", brand: "Aqualine", category: "washing-machines", listPrice: 44900, summary: "Wash and dry in one machine.", specs: ["8 kg wash / 5 kg dry", "1400 rpm spin", "Energy class D"], staleHours: 72 },
  { sku: "TV-3001", name: '55" 4K HDR Smart TV', brand: "Lumen", category: "televisions", listPrice: 42900, summary: "4K HDR panel with built-in streaming apps and voice remote.", specs: ['55" screen', "4K Ultra HD", "HDR10", "3 x HDMI"] },
  { sku: "TV-3002", name: '65" QLED 4K Smart TV', brand: "Lumen", category: "televisions", listPrice: 79900, summary: "Quantum-dot colour and 120 Hz panel for sport and gaming.", specs: ['65" screen', "QLED", "120 Hz", "4 x HDMI 2.1"] },
  { sku: "TV-3003", name: '32" HD Ready Smart TV', brand: "Vista", category: "televisions", listPrice: 17900, summary: "A simple smart TV for the kitchen or bedroom.", specs: ['32" screen', "HD Ready", "2 x HDMI"] },
  { sku: "SA-4001", name: "Combination Microwave, 25 L", brand: "Brightwell", category: "small-appliances", listPrice: 16900, summary: "Microwave, grill and convection oven in one.", specs: ["25 L", "900 W", "Grill + convection"] },
  { sku: "SA-4002", name: "Cordless Stick Vacuum", brand: "Swiftclean", category: "small-appliances", listPrice: 19900, summary: "Lightweight cordless vacuum with up to 45 minutes of run time.", specs: ["45 min run time", "0.6 L bin", "Wall dock"] },
  { sku: "SA-4003", name: "Dual-Basket Air Fryer, 8 L", brand: "Swiftclean", category: "small-appliances", listPrice: 12900, summary: "Two independent baskets that finish at the same time.", specs: ["8 L total", "2 baskets", "6 presets"] },
];

/**
 * Returns the catalogue as the mock feed would report it now. Every product is
 * stamped as checked at `now`, except rows with `staleHours`, which simulate a
 * product whose price has not been confirmed recently (to exercise the stale
 * price guard).
 */
export function fetchMockFeed(now: Date = new Date()): Product[] {
  return ROWS.map(({ staleHours, ...row }) => ({
    ...row,
    priceSource: "mock-feed",
    priceCheckedAt: new Date(now.getTime() - (staleHours ?? 0) * 3_600_000).toISOString(),
  }));
}

export const ALL_CATEGORIES: Category[] = ["fridges-freezers", "washing-machines", "televisions", "small-appliances"];
