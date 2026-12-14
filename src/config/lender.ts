/**
 * Lender settings: the ONE file to update when the finance partner's
 * contract and rate card are confirmed.
 *
 * Everything here is an ILLUSTRATIVE PLACEHOLDER until then, and the site
 * shows an "Illustrative example – subject to status" disclaimer while
 * `illustrative` is true.
 */
export const LENDER = {
  /** Lender's legal name, shown in FCA disclosures. */
  name: "[Lending partner]",
  /** true until real rates are confirmed: shows illustrative-rate banners. */
  illustrative: true,

  /** Representative APR in basis points (3990 = 39.9%). */
  representativeAprBps: 3990,
  /** APR bands the eligibility check can return (illustrative). */
  aprBandsBps: [1990, 2990, 3990, 4990],

  /** Terms offered, in months. */
  termsMonths: [12, 24, 36, 48],
  defaultTermMonths: 36,

  /** Optional deposit, as % of price. */
  depositMinPct: 0,
  depositMaxPct: 50,
  depositStepPct: 5,
  defaultDepositPct: 10,

  /** Smallest and largest amounts of credit the lender offers, in pence. */
  minCreditPence: 15000, // £150
  maxCreditPence: 300000, // £3,000

  /** Merchant fee (MDR) the lender keeps from settlement. A Mr. Nice cost; never charged to the customer. */
  merchantFeeBps: Number(process.env.FINANCE_MERCHANT_FEE_BPS ?? 300), // 3%
  /** Working days from delivery to settlement (for cash-flow modelling). */
  settlementDays: 3,

  /** FCA status wording. PLACEHOLDER: confirm the route (own permission or appointed representative). */
  fcaStatus:
    "Mr. Nice is a credit broker, not a lender. [PLACEHOLDER: Mr. Nice Ltd is an appointed representative of [Lending partner], authorised and regulated by the Financial Conduct Authority (FRN [000000]).] We take no commission from our lending partner.",
} as const;
