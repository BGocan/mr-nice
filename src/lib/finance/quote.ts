import { LENDER } from "@/config/lender";
import type { Pence } from "../money";

export interface QuoteInput {
  /** Cash price (list price), pence. */
  price: Pence;
  depositPct: number;
  termMonths: number;
  aprBps?: number;
}

export interface Quote {
  cashPrice: Pence;
  deposit: Pence;
  credit: Pence;
  termMonths: number;
  aprBps: number;
  /** Fixed nominal annual interest rate implied by the APR, in basis points. */
  interestRateBps: number;
  monthly: Pence;
  totalInterest: Pence;
  /** Deposit plus all monthly payments. */
  totalPayable: Pence;
  withinLimits: boolean;
}

/**
 * Illustrative instalment quote for display. Uses the APR to derive a monthly
 * rate ((1 + APR)^(1/12) - 1) and a standard fixed-payment schedule.
 * The lender's own figures always replace this at application.
 *
 * Never changes the cash price: finance is built on top of the list price.
 */
export function quote({ price, depositPct, termMonths, aprBps = LENDER.representativeAprBps }: QuoteInput): Quote {
  const deposit = Math.round((price * depositPct) / 100);
  const credit = price - deposit;
  const apr = aprBps / 10_000;
  const r = Math.pow(1 + apr, 1 / 12) - 1;
  const monthlyExact = r === 0 ? credit / termMonths : (credit * r) / (1 - Math.pow(1 + r, -termMonths));
  const monthly = Math.round(monthlyExact);
  const totalPayable = deposit + monthly * termMonths;
  return {
    cashPrice: price,
    deposit,
    credit,
    termMonths,
    aprBps,
    interestRateBps: Math.round(r * 12 * 10_000),
    monthly,
    totalInterest: totalPayable - price,
    totalPayable,
    withinLimits: credit === 0 || (credit >= LENDER.minCreditPence && credit <= LENDER.maxCreditPence),
  };
}

export function depositOptions(): number[] {
  const out: number[] = [];
  for (let p = LENDER.depositMinPct; p <= LENDER.depositMaxPct; p += LENDER.depositStepPct) out.push(p);
  return out;
}

export function formatPct(bps: number): string {
  return `${(bps / 100).toFixed(1)}%`;
}
