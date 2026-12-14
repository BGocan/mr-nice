"use client";

import { useState } from "react";
import { useBasket } from "./BasketProvider";

export function AddToBasket({ sku, name, disabled }: { sku: string; name: string; disabled?: boolean }) {
  const { add } = useBasket();
  const [added, setAdded] = useState(false);
  if (disabled)
    return (
      <button className="btn btn-block" disabled>
        Price being re-checked
      </button>
    );
  return (
    <>
      <button
        className="btn btn-primary btn-block"
        onClick={() => {
          add(sku);
          setAdded(true);
          setTimeout(() => setAdded(false), 2000);
        }}
      >
        {added ? "Added to basket" : "Add to basket"}
        <span className="visually-hidden"> {name}</span>
      </button>
      <span role="status" className="visually-hidden">
        {added ? `${name} added to basket` : ""}
      </span>
    </>
  );
}
