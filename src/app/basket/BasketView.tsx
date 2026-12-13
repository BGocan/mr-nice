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
      <p>
        Your basket is empty. <Link href="/">Start shopping</Link>
      </p>
    );

  const total = rows.reduce((s, r) => s + r.product.listPrice * r.quantity, 0);

  return (
    <div className="panel">
      <table className="table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Qty</th>
            <th className="num">Price</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.sku}>
              <td>{r.product.name}</td>
              <td>
                <select value={r.quantity} onChange={(e) => setQuantity(r.sku, Number(e.target.value))} aria-label="Quantity">
                  {[0, 1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n === 0 ? "Remove" : n}
                    </option>
                  ))}
                </select>
              </td>
              <td className="num">{formatGBP(r.product.listPrice * r.quantity)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={2}>Fees</td>
            <td className="num">{formatGBP(0)}</td>
          </tr>
          <tr className="total">
            <td colSpan={2}>Total</td>
            <td className="num">{formatGBP(total)}</td>
          </tr>
        </tfoot>
      </table>
      <Link href="/checkout" className="btn btn-primary">
        Go to checkout
      </Link>
    </div>
  );
}
