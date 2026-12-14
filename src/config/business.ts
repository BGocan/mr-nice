/**
 * Mr. Nice's own economics. Rates are basis points (1 bp = 0.01%) so money
 * maths stays in integer pence.
 *
 * None of these is ever used to work out what the customer pays: the customer
 * always pays the supplier's current list price (lib/pricing/customerPrice.ts).
 */
export const BUSINESS = {
  /** Trade discount Mr. Nice receives off the supplier list price. */
  tradeDiscountBps: 1000, // 10%
  /** UK standard VAT rate. Consumer list prices include VAT. */
  vatRateBps: 2000, // 20%
  /** A product whose price is older than this cannot be bought. */
  priceMaxAgeHours: 24,
  /** PLACEHOLDER card fee on deposits and pay-in-full orders. */
  cardFeeBps: Number(process.env.CARD_FEE_BPS ?? 150), // 1.5%
} as const;
