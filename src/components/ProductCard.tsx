import Link from "next/link";
import { isPriceFresh, type Product } from "@/lib/catalogue";
import { formatGBP } from "@/lib/money";
import { customerPrice } from "@/lib/pricing/customerPrice";
import { AddToBasket } from "./AddToBasket";
import { NoMarkupBadge } from "./NoMarkupBadge";
import { PriceStamp } from "./PriceStamp";
import { ProductImage } from "./ProductImage";
import { SpecChips } from "./SpecChips";

/**
 * FCA-safe card: shows the cash price only. No monthly figures here; the
 * "Spread the cost" link goes to the estimator, which carries the
 * representative example.
 */
export function ProductCard({ product }: { product: Product }) {
  const fresh = isPriceFresh(product);
  return (
    <article className="card product-card">
      <div className="art">
        <ProductImage product={product} />
      </div>
      <p className="brand">{product.brand}</p>
      <h3>
        <Link href={`/product/${product.sku}`}>{product.name}</Link>
      </h3>
      <SpecChips product={product} />
      <div className="card-foot">
        <div>
          <p className="price">{formatGBP(customerPrice(product))}</p>
          <PriceStamp product={product} />
        </div>
        <div className="btn-row">
          <NoMarkupBadge />
          <Link href={`/product/${product.sku}#finance`} className="badge badge-forest">
            Spread the cost<span className="visually-hidden"> of {product.name}</span>
          </Link>
        </div>
        <AddToBasket sku={product.sku} name={product.name} disabled={!fresh} />
      </div>
    </article>
  );
}
