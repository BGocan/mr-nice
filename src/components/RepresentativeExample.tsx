import { LENDER } from "@/config/lender";
import { formatPct, quote } from "@/lib/finance";
import { formatGBP, type Pence } from "@/lib/money";

/**
 * The FCA representative example, always built from the same quote engine as
 * the estimator so the figures can never disagree.
 */
export function RepresentativeExample({ price }: { price: Pence }) {
  const q = quote({ price, depositPct: LENDER.defaultDepositPct, termMonths: LENDER.defaultTermMonths });
  return (
    <div className="rep-example">
      <strong>Representative example{LENDER.illustrative ? " (illustrative – subject to status)" : ""}</strong>
      Cash price {formatGBP(q.cashPrice)}. Deposit {formatGBP(q.deposit)}. Total amount of credit {formatGBP(q.credit)}. {q.termMonths}{" "}
      monthly payments of {formatGBP(q.monthly)}. Total amount payable {formatGBP(q.totalPayable)}. Interest rate{" "}
      {formatPct(q.interestRateBps)} p.a. (fixed). <strong style={{ display: "inline" }}>Representative {formatPct(q.aprBps)} APR.</strong>
    </div>
  );
}
