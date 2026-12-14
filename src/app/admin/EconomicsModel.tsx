"use client";

import { useState } from "react";
import { modelEconomics } from "@/lib/ledger/model";
import { formatGBP } from "@/lib/money";

interface Defaults {
  mdrBps: number;
  cardFeeBps: number;
  depositPct: number;
}

const FIELDS = [
  { key: "price", label: "List price, inc VAT (£)", step: 1 },
  { key: "financedPct", label: "Orders on finance (%)", step: 5 },
  { key: "depositPct", label: "Average deposit (%)", step: 5 },
  { key: "mdrPct", label: "Lender MDR (% of credit)", step: 0.1 },
  { key: "cardFeePct", label: "Card fee (%)", step: 0.1 },
  { key: "delivery", label: "Delivery cost per order, inc VAT (£)", step: 1 },
  { key: "returnRatePct", label: "Return / cancellation rate (%)", step: 0.5 },
  { key: "returnCost", label: "Cost per return: collection, handling (£)", step: 1 },
  { key: "cac", label: "Customer acquisition cost per order (£)", step: 1 },
] as const;

type Key = (typeof FIELDS)[number]["key"];

export function EconomicsModel({ defaults }: { defaults: Defaults }) {
  const [v, setV] = useState<Record<Key, number>>({
    price: 600,
    financedPct: 80,
    depositPct: defaults.depositPct,
    mdrPct: defaults.mdrBps / 100,
    cardFeePct: defaults.cardFeeBps / 100,
    delivery: 0,
    returnRatePct: 6,
    returnCost: 60,
    cac: 15,
  });

  const r = modelEconomics({
    price: Math.round(v.price * 100),
    financedPct: v.financedPct,
    depositPct: v.depositPct,
    mdrBps: Math.round(v.mdrPct * 100),
    cardFeeBps: Math.round(v.cardFeePct * 100),
    deliveryCost: Math.round(v.delivery * 100),
    returnRatePct: v.returnRatePct,
    returnCost: Math.round(v.returnCost * 100),
    cac: Math.round(v.cac * 100),
  });

  return (
    <div className="admin-grid">
      <form className="panel" onSubmit={(e) => e.preventDefault()}>
        <div className="input-grid">
          {FIELDS.map((f) => (
            <div className="field" key={f.key} style={{ marginBottom: 8 }}>
              <label htmlFor={`m-${f.key}`}>{f.label}</label>
              <input
                id={`m-${f.key}`}
                type="number"
                min={0}
                step={f.step}
                value={v[f.key]}
                onChange={(e) => setV({ ...v, [f.key]: Number(e.target.value) || 0 })}
              />
            </div>
          ))}
        </div>
        <p className="small muted">White-goods returns usually need a two-person collection. Assumed costs are placeholders until confirmed with the supplier.</p>
      </form>
      <div className="panel" aria-live="polite">
        <table className="table">
          <caption className="visually-hidden">Contribution per order</caption>
          <tbody>
            {r.lines.map((l) => (
              <tr key={l.label} className={l.kind === "subtotal" ? "subtotal" : l.kind === "total" ? "total" : undefined}>
                <td>{l.label}</td>
                <td className={`num${l.amount < 0 ? " neg" : ""}`}>{formatGBP(l.amount)}</td>
              </tr>
            ))}
            <tr><td>Contribution as % of price</td><td className="num">{(r.contributionBps / 100).toFixed(1)}%</td></tr>
          </tbody>
        </table>
        <p className={r.contribution < 0 ? "error-text" : "small"} style={{ marginTop: 16 }}>
          {r.breakEvenMdrBps === null
            ? "No financed orders in this mix."
            : `Break-even lender MDR with these costs: ${(r.breakEvenMdrBps / 100).toFixed(2)}%. Any higher and each order loses money.`}
        </p>
      </div>
    </div>
  );
}
