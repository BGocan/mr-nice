import { BasketView } from "./BasketView";
import { listProducts } from "@/lib/catalogue";

export const dynamic = "force-dynamic";

export default function BasketPage() {
  return (
    <>
      <h1>Your basket</h1>
      <BasketView products={listProducts()} />
    </>
  );
}
