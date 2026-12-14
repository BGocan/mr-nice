"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useBasket } from "@/components/BasketProvider";
import { FinanceEstimator } from "@/components/FinanceEstimator";
import { LENDER } from "@/config/lender";
import type { Product } from "@/lib/catalogue/types";
import { formatPct } from "@/lib/finance/quote";
import { formatGBP } from "@/lib/money";
import type { Order } from "@/lib/orders";

const STEPS = ["Delivery", "Payment plan", "Review and apply", "Done"];

export function CheckoutFlow({ products }: { products: Product[] }) {
  const { lines, clear } = useBasket();
  const [step, setStep] = useState(0);
  const [customer, setCustomer] = useState<Record<string, string>>({});
  const [method, setMethod] = useState<"finance" | "card">("finance");
  const [plan, setPlan] = useState<{ depositPct: number; termMonths: number }>({ depositPct: LENDER.defaultDepositPct, termMonths: LENDER.defaultTermMonths });
  const [agreeHard, setAgreeHard] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const go = (n: number) => {
    setStep(n);
    setTimeout(() => headingRef.current?.focus(), 0);
  };

  const total = lines.reduce((s, l) => s + (products.find((p) => p.sku === l.sku)?.listPrice ?? 0) * l.quantity, 0);

  if (!lines.length && !order)
    return (
      <div className="panel">
        <p>Your basket is empty.</p>
        <Link href="/shop" className="btn btn-primary">Browse appliances</Link>
      </div>
    );

  async function place() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines, paymentMethod: method, depositPct: plan.depositPct, termMonths: plan.termMonths, customer }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Checkout failed");
      setOrder(data.order);
      if (data.order.status === "settled") clear();
      go(3);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Checkout failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <ol className="stepper" aria-label="Checkout progress">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined} className={i < step ? "done" : undefined}>
            {i + 1}. {s}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            setCustomer(Object.fromEntries([...fd.entries()].map(([k, v]) => [k, String(v)])));
            go(1);
          }}
        >
          <h2 ref={headingRef} tabIndex={-1}>Delivery details</h2>
          <div className="field-row">
            <div className="field"><label htmlFor="firstName">First name</label><input id="firstName" name="firstName" type="text" required autoComplete="given-name" defaultValue={customer.firstName} /></div>
            <div className="field"><label htmlFor="lastName">Last name<span className="hint">Demo: &quot;Decline&quot; or &quot;Refer&quot; shows other outcomes</span></label><input id="lastName" name="lastName" type="text" required autoComplete="family-name" defaultValue={customer.lastName} /></div>
          </div>
          <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" defaultValue={customer.email} /></div>
          <div className="field"><label htmlFor="address">Delivery address</label><input id="address" name="address" type="text" required autoComplete="street-address" defaultValue={customer.address} /></div>
          <div className="field"><label htmlFor="postcode">Postcode</label><input id="postcode" name="postcode" type="text" required autoComplete="postal-code" defaultValue={customer.postcode} /></div>
          <button className="btn btn-primary">Continue to payment plan</button>
        </form>
      )}

      {step === 1 && (
        <div className="panel">
          <h2 ref={headingRef} tabIndex={-1}>How would you like to pay?</h2>
          <p>Your total is <strong>{formatGBP(total)}</strong>: the list price, with £0 markup and £0 fees.</p>
          <fieldset>
            <legend className="visually-hidden">Payment method</legend>
            <label className="radio-card">
              <input type="radio" name="method" checked={method === "finance"} onChange={() => setMethod("finance")} />
              <span><strong>Spread the cost</strong><br /><span className="muted small">Monthly payments with our lending partner. Subject to status.</span></span>
            </label>
            <label className="radio-card">
              <input type="radio" name="method" checked={method === "card"} onChange={() => setMethod("card")} />
              <span><strong>Pay in full by card</strong><br /><span className="muted small">Demo: no card is charged.</span></span>
            </label>
          </fieldset>
          {method === "finance" && (
            <FinanceEstimator price={total} initialDepositPct={plan.depositPct} initialTermMonths={plan.termMonths} onChange={setPlan} showEligibilityCta={false} headingLevel="h3" />
          )}
          <div className="btn-row" style={{ marginTop: 24 }}>
            <button className="btn btn-primary" onClick={() => go(2)}>Review</button>
            <button className="btn btn-quiet" onClick={() => go(0)}>Back</button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="panel">
          <h2 ref={headingRef} tabIndex={-1}>Review and {method === "finance" ? "apply" : "pay"}</h2>
          <table className="table">
            <tbody>
              <tr><th scope="row">Deliver to</th><td>{customer.firstName} {customer.lastName}, {customer.address}, {customer.postcode}</td></tr>
              <tr><th scope="row">Total price</th><td className="num">{formatGBP(total)}</td></tr>
              {method === "finance" ? (
                <>
                  <tr><th scope="row">Deposit today</th><td className="num">{formatGBP(Math.round((total * plan.depositPct) / 100))}</td></tr>
                  <tr><th scope="row">Term</th><td>{plan.termMonths} months at representative {formatPct(LENDER.representativeAprBps)} APR</td></tr>
                </>
              ) : (
                <tr><th scope="row">Payment</th><td>Card, in full</td></tr>
              )}
            </tbody>
          </table>
          {method === "finance" && (
            <>
              <div className="callout callout-illustrative">
                <strong>Before you apply:</strong> applying is a <strong>full (hard) credit search</strong>, which other lenders can see.
                If you haven&apos;t yet, <Link href="/check-eligibility">check your eligibility</Link> first with a soft search.
              </div>
              <label className="check">
                <input type="checkbox" checked={agreeHard} onChange={(e) => setAgreeHard(e.target.checked)} />
                I understand that applying means a hard credit search.
              </label>
            </>
          )}
          {error && <p className="error-text" role="alert">{error}</p>}
          <div className="btn-row" style={{ marginTop: 16 }}>
            <button className="btn btn-primary" disabled={busy || (method === "finance" && !agreeHard)} onClick={place}>
              {busy ? "Please wait…" : method === "finance" ? `Apply with ${LENDER.name}` : "Place order"}
            </button>
            <button className="btn btn-quiet" onClick={() => go(1)}>Back</button>
          </div>
        </div>
      )}

      {step === 3 && order && (
        <div className={`panel ${order.status === "settled" ? "result-likely" : "result-unlikely"}`}>
          <h2 ref={headingRef} tabIndex={-1}>
            {order.status === "settled" ? "Thank you, your order is confirmed" : order.status === "finance_referred" ? "The lender needs a bit more information" : "Finance wasn't approved this time"}
          </h2>
          <p>Order {order.id} · {formatGBP(order.total)} · £0 fees</p>
          {order.finance && <p>{order.finance.message}</p>}
          {order.status === "settled" ? (
            <p>In production we&apos;d now confirm your delivery date by email.</p>
          ) : (
            <>
              <p>Nothing has been ordered and you haven&apos;t been charged.</p>
              <div className="btn-row">
                <button className="btn" onClick={() => { setMethod("card"); setOrder(null); go(1); }}>Pay in full instead</button>
                <a className="btn btn-quiet" href="https://www.moneyhelper.org.uk/">Free money advice (MoneyHelper)</a>
              </div>
            </>
          )}
          <p style={{ marginTop: 16 }}><Link href="/shop">Back to shop</Link></p>
        </div>
      )}
    </>
  );
}
