import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToBasket } from "@/components/AddToBasket";
import { ProductIcon } from "@/components/ProductIcon";
import { CATEGORY_LABELS, getProduct, isPriceFresh } from "@/lib/catalogue";
import { formatGBP } from "@/lib/money";
import { customerPrice } from "@/lib/pricing/customerPrice";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ sku: string }> }) {
  const { sku } = await params;
  const product = getProduct(sku);
  if (!product) notFound();
  const fresh = isPriceFresh(product);

  return (
    <div className="product-page">
      <p className="crumbs">
        <Link href="/">Shop</Link> / <Link href={`/?category=${product.category}`}>{CATEGORY_LABELS[product.category]}</Link>
      </p>
      <div className="product-layout">
        <ProductIcon category={product.category} large />
        <div>
          <p className="brand">{product.brand}</p>
          <h1>{product.name}</h1>
          <p>{product.summary}</p>
          <p className="price big">{formatGBP(customerPrice(product))}</p>
          <p className="muted small">
            Price checked {new Date(product.priceCheckedAt).toLocaleString("en-GB", { timeZone: "Europe/London" })} ·{" "}
            {fresh ? "list price, no markup" : "being re-confirmed, not available to buy right now"}
          </p>
          <AddToBasket sku={product.sku} disabled={!fresh} />
          <h2>Key specs</h2>
          <ul>
            {product.specs.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <div className="notice">
            <strong>Spread the cost.</strong> Apply for finance at checkout. The amount you borrow is exactly the list price. Mr.
            Nice adds no fees and takes no commission. Interest and terms are set by our lending partner and shown to you before
            you sign.
          </div>
        </div>
      </div>
    </div>
  );
}
