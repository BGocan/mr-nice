"use client";

import { useMemo, useState } from "react";
import { EconomicsTable } from "@/components/EconomicsTable";
import { buildSaleEntries, computeEconomics } from "@/lib/ledger";
import { applyBps, formatGBP } from "@/lib/money";

const SCENARIOS = [
  { label: "Card, 1.5%", method: "card" as const, feeBps: 150 },
  { label: "Finance, 3% fee", method: "finance" as const, feeBps: 300 },
  { label: "Interest-free, 8% subsidy", method: "finance" as const, feeBps: 800 },
  { label: "Interest-free, 12% subsidy", method: "finance" as const, feeBps: 1200 },
];

export function Calculator({ defaultFeeBps, defaultCardFeeBps }: { defaultFeeBps: number; defaultCardFeeBps: number }) {
  const [price, setPrice] = useState(600);
  const [method, setMethod] = useState<"finance" | "card">("finance");
  const [feePct, setFeePct] = useState(defaultFeeBps / 100);
  const [returnRate, setReturnRate] = useState(5);
  const [returnCost, setReturnCost] = useState(40);

  const pence = Math.round(price * 100);
  const supplier = pence - applyBps(pence, 1000);
  const fee = applyBps(pence, Math.round(feePct * 100));
  const economics = useMemo(
    () => computeEconomics(buildSaleEntries({ customerTotal: pence, supplierTotal: supplier, paymentMethod: method, fee })),
    [pence, supplier, method, fee],
  );
  const returnAllowance = Math.round((returnRate / 100) * returnCost * 100);
  const afterReturns = economics.contribution - returnAllowance;
  const breakEvenFeePct = (economics.grossMarginNet / pence) * 100;

  return (
    <div className="calc">
      <div className="panel">
        <h2>Inputs</h2>
        <label>
          List price, inc VAT (£)
          <input type="number" min={1} value={price} onChange={(e) => setPrice(Number(e.target.value) || 0)} />
        </label>
        <label>
          Payment
          <select
            value={method}
            onChange={(e) => {
              const m = e.target.value as "finance" | "card";
              setMethod(m);
              setFeePct((m === "card" ? defaultCardFeeBps : defaultFeeBps) / 100);
            }}
          >
            <option value="finance">Finance</option>
            <option value="card">Card</option>
          </select>
        </label>
        <label>
          {method === "finance" ? "Lender merchant fee" : "Card fee"} (% of price)
          <input type="number" step={0.1} min={0} value={feePct} onChange={(e) => setFeePct(Number(e.target.value) || 0)} />
        </label>
        <label>
          Return rate (%)
          <input type="number" step={0.5} min={0} value={returnRate} onChange={(e) => setReturnRate(Number(e.target.value) || 0)} />
        </label>
        <label>
          Cost per return (£, collection and handling)
          <input type="number" min={0} value={returnCost} onChange={(e) => setReturnCost(Number(e.target.value) || 0)} />
        </label>
        <div className="scenarios">
          {SCENARIOS.map((s) => (
            <button
              key={s.label}
              type="button"
              className="chip"
              onClick={() => {
                setMethod(s.method);
                setFeePct(s.feeBps / 100);
              }}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
      <div className="panel">
        <h2>Result per sale</h2>
        <EconomicsTable economics={economics} />
        <table className="table">
          <tbody>
            <tr>
              <td>Return allowance ({returnRate}% × £{returnCost})</td>
              <td className="num neg">{formatGBP(-returnAllowance)}</td>
            </tr>
            <tr className="total">
              <td>Contribution after returns</td>
              <td className={`num${afterReturns < 0 ? " neg" : ""}`}>{formatGBP(afterReturns)}</td>
            </tr>
          </tbody>
        </table>
        <p className={afterReturns < 0 ? "error" : "muted small"}>
          Break-even fee: {breakEvenFeePct.toFixed(2)}% of the price, before returns. Any lender fee above that loses money on
          every sale.
        </p>
      </div>
    </div>
  );
}
