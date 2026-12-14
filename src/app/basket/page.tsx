import type { Metadata } from "next";
import { BasketView } from "./BasketView";
import { listProducts } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Your basket" };
export const dynamic = "force-dynamic";

export default function BasketPage() {
  return (
    <div className="container">
      <div className="flow">
        <h1>Your basket</h1>
        <BasketView products={listProducts()} />
      </div>
    </div>
  );
}
