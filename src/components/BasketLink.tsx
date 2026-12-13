"use client";

import Link from "next/link";
import { useBasket } from "./BasketProvider";

export function BasketLink() {
  const { count } = useBasket();
  return (
    <Link href="/basket" className="basket-link">
      Basket{count > 0 && <span className="badge">{count}</span>}
    </Link>
  );
}
