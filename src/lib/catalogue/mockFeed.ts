import type { Category, Product } from "./types";

/**
 * MOCK price feed. Brands, products and prices are invented placeholders, not
 * real supplier data. Replace with a sanctioned supplier price feed once one is
 * agreed in writing. Do not scrape any retailer's website.
 */
type Row = Omit<Product, "price"> & { staleHours?: number };

const ROWS: Row[] = [
  { sku: "FF-1001", name: "60/40 Frost-Free Fridge Freezer, 330 L", brand: "Northwind", category: "fridges-freezers", listPrice: 49900, energyRating: "E", dimensionsCm: { h: 185, w: 60, d: 66 }, summary: "Tall frost-free fridge freezer with no-frost and a door-open alarm.", specs: ["330 L total", "No-frost", "Door alarm"] },
  { sku: "FF-1002", name: "American-Style Fridge Freezer with Water Dispenser", brand: "Brightwell", category: "fridges-freezers", listPrice: 119900, energyRating: "F", dimensionsCm: { h: 179, w: 91, d: 71 }, summary: "Side-by-side fridge freezer with a plumb-free water dispenser.", specs: ["562 L total", "Plumb-free water", "Inox finish"] },
  { sku: "FF-1003", name: "Under-Counter Larder Fridge, 133 L", brand: "Northwind", category: "fridges-freezers", listPrice: 22900, energyRating: "E", dimensionsCm: { h: 85, w: 55, d: 57 }, summary: "Compact larder fridge that fits under a standard worktop.", specs: ["133 L", "Reversible door", "Salad crisper"] },
  { sku: "WM-2001", name: "9 kg 1400 rpm Washing Machine", brand: "Aqualine", category: "washing-machines", listPrice: 37900, energyRating: "A", dimensionsCm: { h: 85, w: 60, d: 55 }, summary: "Quiet inverter motor with a 15-minute quick wash.", specs: ["9 kg drum", "1400 rpm", "15-min quick wash"] },
  { sku: "WM-2002", name: "10 kg Steam Washing Machine", brand: "Brightwell", category: "washing-machines", listPrice: 52900, energyRating: "A", dimensionsCm: { h: 85, w: 60, d: 61 }, summary: "Steam refresh programme and auto-dosing detergent tank.", specs: ["10 kg drum", "1400 rpm", "Auto-dosing"] },
  { sku: "WM-2003", name: "8 kg Washer Dryer", brand: "Aqualine", category: "washing-machines", listPrice: 44900, energyRating: "D", dimensionsCm: { h: 85, w: 60, d: 57 }, summary: "Wash and dry in one machine.", specs: ["8 kg wash / 5 kg dry", "1400 rpm"], staleHours: 72 },
  { sku: "CK-5001", name: "60 cm Double Oven Electric Cooker", brand: "Hearthstone", category: "cookers", listPrice: 54900, energyRating: "A", dimensionsCm: { h: 90, w: 60, d: 60 }, summary: "Freestanding cooker with a ceramic hob, fan oven and separate grill.", specs: ["Ceramic hob", "Double oven", "Fan assisted"] },
  { sku: "CK-5002", name: "Built-In Single Fan Oven", brand: "Hearthstone", category: "cookers", listPrice: 32900, energyRating: "A", dimensionsCm: { h: 60, w: 60, d: 57 }, summary: "Easy-clean enamel single oven with a 72 L cavity.", specs: ["72 L", "Easy-clean enamel", "Timer"] },
  { sku: "TV-3001", name: '55" 4K HDR Smart TV', brand: "Lumen", category: "televisions", listPrice: 42900, energyRating: "F", dimensionsCm: { h: 72, w: 123, d: 8 }, summary: "4K HDR picture with built-in streaming apps and a voice remote.", specs: ['55"', "4K HDR", "3 x HDMI"] },
  { sku: "TV-3002", name: '65" QLED 4K Smart TV', brand: "Lumen", category: "televisions", listPrice: 79900, energyRating: "G", dimensionsCm: { h: 84, w: 145, d: 6 }, summary: "Quantum-dot colour and a 120 Hz panel for sport and gaming.", specs: ['65"', "QLED", "120 Hz"] },
  { sku: "TV-3003", name: '32" HD Ready Smart TV', brand: "Vista", category: "televisions", listPrice: 17900, energyRating: "E", dimensionsCm: { h: 44, w: 73, d: 8 }, summary: "A simple smart TV for the kitchen or bedroom.", specs: ['32"', "HD Ready", "2 x HDMI"] },
  { sku: "HE-4001", name: "Combination Microwave, 25 L", brand: "Brightwell", category: "home-essentials", listPrice: 16900, dimensionsCm: { h: 30, w: 49, d: 40 }, summary: "Microwave, grill and convection oven in one.", specs: ["25 L", "900 W", "Grill + convection"] },
  { sku: "HE-4002", name: "Cordless Stick Vacuum", brand: "Swiftclean", category: "home-essentials", listPrice: 19900, summary: "Lightweight cordless vacuum with up to 45 minutes of run time.", specs: ["45 min run time", "0.6 L bin", "Wall dock"] },
  { sku: "HE-4003", name: "Dual-Basket Air Fryer, 8 L", brand: "Swiftclean", category: "home-essentials", listPrice: 12900, dimensionsCm: { h: 32, w: 40, d: 38 }, summary: "Two independent baskets that finish at the same time.", specs: ["8 L total", "2 baskets", "6 presets"] },
];

/**
 * The catalogue as the mock feed reports it at `now`. Prices are stamped as
 * checked at the most recent 06:00 UTC sync, except rows with `staleHours`,
 * which simulate a price that hasn't been confirmed recently (to exercise the
 * stale-price guard).
 */
export function fetchMockFeed(now: Date = new Date()): Product[] {
  const lastSync = new Date(now);
  lastSync.setUTCHours(6, 0, 0, 0);
  if (lastSync > now) lastSync.setUTCDate(lastSync.getUTCDate() - 1);

  return ROWS.map(({ staleHours, ...row }) => ({
    ...row,
    price: {
      source: "mock-feed",
      method: "Daily price-list sync, demo data",
      checkedAt: (staleHours ? new Date(now.getTime() - staleHours * 3_600_000) : lastSync).toISOString(),
    },
  }));
}

export const ALL_CATEGORIES: Category[] = ["fridges-freezers", "washing-machines", "cookers", "televisions", "home-essentials"];
