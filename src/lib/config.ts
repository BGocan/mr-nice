/**
 * Business constants. All rates are in basis points (1 bp = 0.01%) so that
 * money maths stays in integers (pence).
 *
 * These are the only knobs that affect Mr. Nice's own economics. None of them
 * is ever used to compute what the customer pays: the customer always pays
 * the supplier's current list price (see pricing/customerPrice.ts).
 */
export const BUSINESS = {
  /** Trade discount Mr. Nice receives off the supplier list price. */
  tradeDiscountBps: 1000, // 10%
  /** UK standard VAT rate. Consumer list prices include VAT. */
  vatRateBps: 2000, // 20%
  /** A product whose price is older than this cannot be bought. */
  priceMaxAgeHours: 24,
  /**
   * PLACEHOLDER until the finance partner's rate card is known.
   * The merchant fee the lender deducts from settlement. It is a cost to
   * Mr. Nice, never passed to the customer.
   */
  financeMerchantFeeBps: Number(process.env.FINANCE_MERCHANT_FEE_BPS ?? 300), // 3%
  /** PLACEHOLDER card processing fee for customers who pay in full. */
  cardFeeBps: Number(process.env.CARD_FEE_BPS ?? 150), // 1.5%
} as const;
