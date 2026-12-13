import type { UnitEconomics } from "@/lib/ledger";
import { formatGBP } from "@/lib/money";

export function EconomicsTable({ economics: e }: { economics: UnitEconomics }) {
  const rows: [string, number, string?][] = [
    ["Customer paid (list price, inc VAT)", e.customerPaid],
    ["Revenue ex VAT", e.revenueNet],
    ["Supplier cost ex VAT (list − 10%)", -e.supplierCostNet],
    ["Gross margin ex VAT", e.grossMarginNet, "sub"],
    ["Lender / card fee (absorbed)", -e.paymentFees],
    ["Contribution", e.contribution, "total"],
  ];
  return (
    <table className="table">
      <tbody>
        {rows.map(([label, value, cls]) => (
          <tr key={label} className={cls}>
            <td>{label}</td>
            <td className={`num${value < 0 ? " neg" : ""}`}>{formatGBP(value)}</td>
          </tr>
        ))}
        <tr>
          <td>Contribution as % of price</td>
          <td className="num">{(e.contributionBps / 100).toFixed(1)}%</td>
        </tr>
        <tr>
          <td>Cash received from lender / card processor</td>
          <td className="num">{formatGBP(e.cashReceived)}</td>
        </tr>
        <tr>
          <td>Net VAT payable to HMRC</td>
          <td className="num">{formatGBP(e.netVatPayable)}</td>
        </tr>
      </tbody>
    </table>
  );
}
