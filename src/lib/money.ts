/** All money is integer pence. */
export type Pence = number;

export function applyBps(amount: Pence, bps: number): Pence {
  return Math.round((amount * bps) / 10_000);
}

/** VAT contained in a VAT-inclusive amount. */
export function vatIncluded(gross: Pence, vatRateBps: number): Pence {
  return Math.round((gross * vatRateBps) / (10_000 + vatRateBps));
}

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });

export function formatGBP(amount: Pence): string {
  return gbp.format(amount / 100);
}
