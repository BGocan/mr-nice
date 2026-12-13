import { BUSINESS } from "../config";
import { applyBps, type Pence } from "../money";

export type FinanceDecision = "approved" | "referred" | "declined";

export interface FinanceApplication {
  orderId: string;
  /** Amount of credit requested: always exactly the order total at list price. */
  amount: Pence;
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
  /** The amount the customer borrowed (= order total). */
  grossAmount: Pence;
  /** Fee the lender keeps. A Mr. Nice cost; never charged to the customer. */
  merchantFee: Pence;
  /** Cash the lender pays Mr. Nice. */
  netPaid: Pence;
}

/**
 * Integration point for the finance partner. A real implementation would
 * redirect to, or embed, the lender's hosted application and receive the
 * decision and settlement by webhook.
 */
export interface FinanceProvider {
  name: string;
  apply(app: FinanceApplication): Promise<FinanceResult>;
  settle(applicationId: string, grossAmount: Pence): Promise<FinanceSettlement>;
}

/**
 * MOCK lender for demos. Decision is driven by the applicant's last name so
 * every path can be exercised: "Decline" -> declined, "Refer" -> referred,
 * anything else -> approved. It does no credit check.
 */
export class MockFinanceProvider implements FinanceProvider {
  name = "Demo Lender (mock)";

  async apply(app: FinanceApplication): Promise<FinanceResult> {
    const key = app.applicant.lastName.trim().toLowerCase();
    const decision: FinanceDecision = key === "decline" ? "declined" : key === "refer" ? "referred" : "approved";
    const message = {
      approved: "Approved in principle by the demo lender. In production the lender shows its own credit terms and agreement here.",
      referred: "The demo lender needs more information. In production the customer would continue on the lender's site.",
      declined: "The demo lender could not approve this application. You can still pay in full.",
    }[decision];
    return { applicationId: `APP-${app.orderId}`, decision, message };
  }

  async settle(applicationId: string, grossAmount: Pence): Promise<FinanceSettlement> {
    const merchantFee = applyBps(grossAmount, BUSINESS.financeMerchantFeeBps);
    return { applicationId, grossAmount, merchantFee, netPaid: grossAmount - merchantFee };
  }
}
