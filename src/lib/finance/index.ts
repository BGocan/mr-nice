import { LENDER } from "@/config/lender";
import { applyBps, type Pence } from "../money";

export * from "./quote";
export * from "./eligibility";

export type FinanceDecision = "approved" | "referred" | "declined";

export interface FinanceApplication {
  orderId: string;
  /** Amount of credit requested: list price total minus deposit. */
  amount: Pence;
  termMonths: number;
  applicant: { firstName: string; lastName: string; email: string; postcode: string };
}

export interface FinanceResult {
  applicationId: string;
  decision: FinanceDecision;
  /** Message to show the customer. The lender, not Mr. Nice, sets credit terms. */
  message: string;
}

export interface FinanceSettlement {
  applicationId: string;
  /** The amount the customer borrowed. */
  grossAmount: Pence;
  /** Fee (MDR) the lender keeps. A Mr. Nice cost; never charged to the customer. */
  merchantFee: Pence;
  /** Cash the lender pays Mr. Nice. */
  netPaid: Pence;
}

/**
 * Integration point for the finance partner. A real implementation redirects
 * to, or embeds, the lender's hosted application (a HARD search) and receives
 * the decision and settlement by webhook.
 */
export interface FinanceProvider {
  name: string;
  apply(app: FinanceApplication): Promise<FinanceResult>;
  settle(applicationId: string, grossAmount: Pence): Promise<FinanceSettlement>;
}

/**
 * MOCK lender. Decision is driven by the applicant's last name so every path
 * can be shown: "Decline" -> declined, "Refer" -> referred, else approved.
 * It does no credit check.
 */
export class MockFinanceProvider implements FinanceProvider {
  name = `${LENDER.name} (demo)`;

  async apply(app: FinanceApplication): Promise<FinanceResult> {
    const key = app.applicant.lastName.trim().toLowerCase();
    const decision: FinanceDecision = key === "decline" ? "declined" : key === "refer" ? "referred" : "approved";
    const message = {
      approved: "Approved by the demo lender. In production you'd now read and sign the lender's credit agreement.",
      referred: "The demo lender needs a little more information. In production you'd continue on the lender's site.",
      declined: "The demo lender couldn't approve this application. You can still pay in full, or try a larger deposit.",
    }[decision];
    return { applicationId: `APP-${app.orderId}`, decision, message };
  }

  async settle(applicationId: string, grossAmount: Pence): Promise<FinanceSettlement> {
    const merchantFee = applyBps(grossAmount, LENDER.merchantFeeBps);
    return { applicationId, grossAmount, merchantFee, netPaid: grossAmount - merchantFee };
  }
}
