import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToBasket } from "@/components/AddToBasket";
import { FinanceEstimator } from "@/components/FinanceEstimator";
import { NoMarkupBadge } from "@/components/NoMarkupBadge";
import { PriceStamp } from "@/components/PriceStamp";
import { ProductImage } from "@/components/ProductImage";
import { EnergyBadge } from "@/components/SpecChips";
import { BRAND } from "@/config/brand";
import { CATEGORY_LABELS, getProduct, isPriceFresh } from "@/lib/catalogue";
import { formatGBP } from "@/lib/money";
import { customerPrice } from "@/lib/pricing/customerPrice";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ sku: string }> }): Promise<Metadata> {
  const p = getProduct((await params).sku);
  return { title: p?.name ?? "Product" };
}

export default async function ProductPage({ params }: { params: Promise<{ sku: string }> }) {
  const { sku } = await params;
  const product = getProduct(sku);
  if (!product) notFound();
  const fresh = isPriceFresh(product);
  const price = customerPrice(product);
  const d = product.dimensionsCm;

  return (
    <div className="container">
      <nav className="crumbs" aria-label="Breadcrumb">
        <ol>
          <li><Link href="/shop">Shop</Link></li>
          <li><Link href={`/shop?category=${product.category}`}>{CATEGORY_LABELS[product.category]}</Link></li>
          <li aria-current="page">{product.name}</li>
        </ol>
      </nav>
      <div className="product-grid">
        <div>
          <div className="product-art">
            <ProductImage product={product} />
          </div>
          <h2 style={{ marginTop: 32 }}>Specifications</h2>
          <table className="spec-table">
            <tbody>
              <tr><th scope="row">Brand</th><td>{product.brand}</td></tr>
              {product.energyRating && (
                <tr><th scope="row">Energy class</th><td><EnergyBadge rating={product.energyRating} /></td></tr>
              )}
              {d && (
                <tr><th scope="row">Dimensions</th><td>{d.h} cm high × {d.w} cm wide × {d.d} cm deep</td></tr>
              )}
              {product.specs.map((s, i) => (
                <tr key={s}><th scope="row">{i === 0 ? "Features" : <span className="visually-hidden">Feature</span>}</th><td>{s}</td></tr>
              ))}
              <tr><th scope="row">Product code</th><td>{product.sku}</td></tr>
            </tbody>
          </table>
        </div>

        <div>
          <p className="muted" style={{ textTransform: "uppercase", letterSpacing: "0.06em", fontSize: 13 }}>{product.brand}</p>
          <h1 style={{ fontSize: "clamp(28px, 4vw, 41px)" }}>{product.name}</h1>
          <p>{product.summary}</p>
          <p className="big-price num">{formatGBP(price)}</p>
          <PriceStamp product={product} long />
          <p className="small muted" style={{ marginTop: 8 }}>
            This is the {BRAND.priceLabel}. <NoMarkupBadge />
          </p>
          <div style={{ maxWidth: 360, margin: "24px 0" }}>
            <AddToBasket sku={product.sku} name={product.name} disabled={!fresh} />
          </div>

          <div id="finance" style={{ scrollMarginTop: 96 }}>
            <FinanceEstimator price={price} sku={product.sku} />
          </div>

          <div className="callout">
            <h2 style={{ fontSize: 21 }}>Delivery and returns</h2>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>Delivered by our supplier&apos;s team to your door. Delivery dates confirmed at checkout.</li>
              <li>Changed your mind? Cancel within 14 days of delivery.</li>
              <li>Faulty within 30 days? Get a full refund under the Consumer Rights Act 2015.</li>
            </ul>
            <p style={{ marginTop: 12, marginBottom: 0 }}><Link href="/delivery-and-returns">Full delivery and returns terms</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
}
