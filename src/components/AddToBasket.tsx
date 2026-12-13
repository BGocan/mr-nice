"use client";

import { useState } from "react";
import { useBasket } from "./BasketProvider";

export function AddToBasket({ sku, disabled }: { sku: string; disabled?: boolean }) {
  const { add } = useBasket();
  const [added, setAdded] = useState(false);
  if (disabled) return <button className="btn" disabled>Price being confirmed</button>;
  return (
    <button
      className="btn btn-primary"
      onClick={() => {
        add(sku);
        setAdded(true);
        setTimeout(() => setAdded(false), 1500);
      }}
    >
      {added ? "Added ✓" : "Add to basket"}
    </button>
  );
}
