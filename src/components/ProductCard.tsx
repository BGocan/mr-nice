import Link from "next/link";
import { isPriceFresh, type Product } from "@/lib/catalogue";
import { formatGBP } from "@/lib/money";
import { customerPrice } from "@/lib/pricing/customerPrice";
import { AddToBasket } from "./AddToBasket";
import { ProductIcon } from "./ProductIcon";

export function ProductCard({ product }: { product: Product }) {
  const fresh = isPriceFresh(product);
  return (
    <article className="card">
      <Link href={`/product/${product.sku}`} className="card-link">
        <ProductIcon category={product.category} />
        <p className="brand">{product.brand}</p>
        <h3>{product.name}</h3>
      </Link>
      <p className="price">{formatGBP(customerPrice(product))}</p>
      <p className="muted small">No markup · £0 fees · finance available</p>
      <AddToBasket sku={product.sku} disabled={!fresh} />
    </article>
  );
}
