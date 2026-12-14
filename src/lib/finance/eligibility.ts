import { LENDER } from "@/config/lender";
import type { Pence } from "../money";

export interface EligibilityInput {
  firstName: string;
  lastName: string;
  dateOfBirth: string; // YYYY-MM-DD
  postcode: string;
  employmentStatus: "employed" | "self-employed" | "retired" | "student" | "unemployed" | "other";
  monthlyIncome: Pence;
  monthlyOutgoings: Pence;
  amount: Pence;
}

export type EligibilityOutcome = "likely" | "possible" | "unlikely";

export interface EligibilityResult {
  outcome: EligibilityOutcome;
  /** Indicative APR the lender might offer, in basis points. */
  indicativeAprBps?: number;
  /** Indicative credit limit, pence. */
  indicativeLimit?: Pence;
  searchType: "soft";
  message: string;
}

/**
 * Soft-search (quotation search) eligibility check. In production this MUST be
 * run by the lender or an eligibility service they approve: Mr. Nice does not
 * access credit files itself. A soft search is not visible to other lenders and
 * does not affect the customer's credit score.
 */
export interface EligibilityProvider {
  check(input: EligibilityInput): Promise<EligibilityResult>;
}

/**
 * MOCK provider. No credit search happens. The outcome depends only on the
 * figures entered (spare monthly income vs. an illustrative repayment), so
 * every path can be demonstrated. Last name "Decline" forces "unlikely".
 */
export class MockEligibilityProvider implements EligibilityProvider {
  async check(input: EligibilityInput): Promise<EligibilityResult> {
    const spare = input.monthlyIncome - input.monthlyOutgoings;
    const illustrativeMonthly = Math.round(input.amount / 24);
    const bands = LENDER.aprBandsBps;

    if (input.lastName.trim().toLowerCase() === "decline" || spare <= 0 || input.employmentStatus === "unemployed" && spare < illustrativeMonthly) {
      return {
        outcome: "unlikely",
        searchType: "soft",
        message:
          "Based on what you've told us, our lending partner is unlikely to approve this right now. Nothing has been recorded on your credit file.",
      };
    }
    if (spare >= illustrativeMonthly * 3) {
      return {
        outcome: "likely",
        indicativeAprBps: bands[1] ?? LENDER.representativeAprBps,
        indicativeLimit: Math.min(LENDER.maxCreditPence, Math.max(input.amount, spare * 12)),
        searchType: "soft",
        message: "You're likely to be accepted. The final decision is made by our lending partner when you apply.",
      };
    }
    return {
      outcome: "possible",
      indicativeAprBps: bands[bands.length - 1] ?? LENDER.representativeAprBps,
      indicativeLimit: input.amount,
      searchType: "soft",
      message:
        "You may be accepted. A larger deposit or a lower-priced item could improve your chances. The final decision is made by our lending partner.",
    };
  }
}
