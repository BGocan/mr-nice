"use client";

import Link from "next/link";
import { useState } from "react";
import { useBasket } from "@/components/BasketProvider";
import type { Product } from "@/lib/catalogue/types";
import type { Order } from "@/lib/orders";
import { formatGBP } from "@/lib/money";
import { EconomicsTable } from "@/components/EconomicsTable";

const STATUS_TEXT: Record<string, string> = {
  settled: "Order confirmed",
  finance_declined: "Finance not approved",
  finance_referred: "Finance needs more information",
};

export function CheckoutForm({ products }: { products: Product[] }) {
  const { lines, clear } = useBasket();
  const [paymentMethod, setPaymentMethod] = useState<"finance" | "card">("finance");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<Order | null>(null);

  const total = lines.reduce((s, l) => s + (products.find((p) => p.sku === l.sku)?.listPrice ?? 0) * l.quantity, 0);

  if (order) {
    const ok = order.status === "settled";
    return (
      <div className="panel">
        <h2>{STATUS_TEXT[order.status] ?? order.status}</h2>
        <p>
          Order <strong>{order.id}</strong> · total {formatGBP(order.total)} · fees {formatGBP(order.customerFees)}
        </p>
        {order.finance && <p className="notice">{order.finance.message}</p>}
        {ok ? (
          <p>In production we would now order your item for delivery and email you a confirmation.</p>
        ) : (
          <p>
            Nothing has been ordered. <button className="linklike" onClick={() => { setOrder(null); setPaymentMethod("card"); }}>Pay in full instead</button>
          </p>
        )}
        {order.economics && (
          <details className="internal">
            <summary>Internal view: what Mr. Nice makes on this order (demo only, never shown to customers)</summary>
            <EconomicsTable economics={order.economics} />
            <p className="muted small">Order history: {order.history.join(" → ")}</p>
          </details>
        )}
        <Link href="/" className="btn">Back to shop</Link>
      </div>
    );
  }

  if (!lines.length)
    return (
      <p>
        Your basket is empty. <Link href="/">Start shopping</Link>
      </p>
    );

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const customer = Object.fromEntries(["firstName", "lastName", "email", "postcode", "address"].map((k) => [k, String(form.get(k) ?? "")]));
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines, paymentMethod, customer }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Checkout failed");
      setOrder(data.order);
      if (data.order.status === "settled") clear();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="panel checkout" onSubmit={submit}>
      <p className="total-line">
        You pay <strong>{formatGBP(total)}</strong>: the list price, £0 fees.
      </p>

      <fieldset>
        <legend>How would you like to pay?</legend>
        <label className="radio">
          <input type="radio" name="pay" checked={paymentMethod === "finance"} onChange={() => setPaymentMethod("finance")} />
          <span>
            <strong>Spread the cost with our lending partner</strong>
            <br />
            <span className="muted small">You borrow exactly {formatGBP(total)}. We add nothing and take no commission. The lender shows you its rate and terms before you sign.</span>
          </span>
        </label>
        <label className="radio">
          <input type="radio" name="pay" checked={paymentMethod === "card"} onChange={() => setPaymentMethod("card")} />
          <span>
            <strong>Pay in full by card</strong>
            <br />
            <span className="muted small">Demo only: no card is charged.</span>
          </span>
        </label>
      </fieldset>

      <fieldset>
        <legend>Your details</legend>
        <div className="row">
          <label>First name<input name="firstName" required autoComplete="given-name" /></label>
          <label>Last name<input name="lastName" required autoComplete="family-name" /></label>
        </div>
        <label>Email<input name="email" type="email" required autoComplete="email" /></label>
        <label>Delivery address<input name="address" required autoComplete="street-address" /></label>
        <label>Postcode<input name="postcode" required autoComplete="postal-code" /></label>
        <p className="muted small">Demo tip: last name &quot;Decline&quot; or &quot;Refer&quot; shows the other finance outcomes.</p>
      </fieldset>

      {error && <p className="error">{error}</p>}
      <button className="btn btn-primary" disabled={busy}>
        {busy ? "Placing order…" : paymentMethod === "finance" ? "Apply for finance" : "Place order"}
      </button>
    </form>
  );
}
