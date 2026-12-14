import type { Metadata } from "next";
import { CheckoutFlow } from "./CheckoutFlow";
import { listProducts } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Checkout" };
export const dynamic = "force-dynamic";

export default function CheckoutPage() {
  return (
    <div className="container">
      <div className="flow">
        <h1>Checkout</h1>
        <CheckoutFlow products={listProducts()} />
      </div>
    </div>
  );
}
