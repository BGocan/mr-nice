import { CheckoutForm } from "./CheckoutForm";
import { listProducts } from "@/lib/catalogue";

export const dynamic = "force-dynamic";

export default function CheckoutPage() {
  return (
    <>
      <h1>Checkout</h1>
      <CheckoutForm products={listProducts()} />
    </>
  );
}
