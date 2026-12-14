"use client";

import Link from "next/link";
import { useBasket } from "@/components/BasketProvider";
import type { Product } from "@/lib/catalogue/types";
import { formatGBP } from "@/lib/money";

export function BasketView({ products }: { products: Product[] }) {
  const { lines, setQuantity } = useBasket();
  const rows = lines
    .map((l) => ({ ...l, product: products.find((p) => p.sku === l.sku) }))
    .filter((r): r is typeof r & { product: Product } => !!r.product);

  if (!rows.length)
    return (
      <div className="panel">
        <p>Your basket is empty.</p>
        <Link href="/shop" className="btn btn-primary">Browse appliances</Link>
      </div>
    );

  const total = rows.reduce((s, r) => s + r.product.listPrice * r.quantity, 0);

  return (
    <div className="panel">
      <table className="table">
        <caption className="visually-hidden">Items in your basket</caption>
        <thead>
          <tr><th scope="col">Item</th><th scope="col">Quantity</th><th scope="col" className="num">Price</th></tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.sku}>
              <td><Link href={`/product/${r.sku}`}>{r.product.name}</Link></td>
              <td>
                <label className="visually-hidden" htmlFor={`qty-${r.sku}`}>Quantity of {r.product.name}</label>
                <select id={`qty-${r.sku}`} value={r.quantity} onChange={(e) => setQuantity(r.sku, Number(e.target.value))} style={{ width: 120 }}>
                  {[0, 1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>{n === 0 ? "Remove" : n}</option>
                  ))}
                </select>
              </td>
              <td className="num">{formatGBP(r.product.listPrice * r.quantity)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr><td colSpan={2}>Markup and fees</td><td className="num">{formatGBP(0)}</td></tr>
          <tr className="total"><td colSpan={2}>Total</td><td className="num">{formatGBP(total)}</td></tr>
        </tfoot>
      </table>
      <div className="btn-row" style={{ marginTop: 24 }}>
        <Link href="/checkout" className="btn btn-primary">Go to checkout</Link>
        <Link href="/check-eligibility" className="btn">Check eligibility first</Link>
      </div>
    </div>
  );
}
