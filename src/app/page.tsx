import Link from "next/link";
import { ApplianceIllustration } from "@/components/ApplianceIllustration";
import { HowWeMakeMoney } from "@/components/HowWeMakeMoney";
import { ProductCard } from "@/components/ProductCard";
import { TrustStrip } from "@/components/TrustStrip";
import { BRAND } from "@/config/brand";
import { ALL_CATEGORIES, CATEGORY_LABELS, listProducts } from "@/lib/catalogue";

export const dynamic = "force-dynamic";

const FEATURED = ["WM-2001", "FF-1001", "CK-5001", "TV-3001"];

export default function Home() {
  const products = listProducts();
  const featured = FEATURED.map((s) => products.find((p) => p.sku === s)!).filter(Boolean);

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <h1>{BRAND.heroTitle}</h1>
            <p className="lead">
              Fridges, washing machines, cookers and TVs at {BRAND.samePriceAs}. Spread the cost with a lender who looks at your life, not
              just your score.
            </p>
            <div className="btn-row">
              <Link href="/check-eligibility" className="btn btn-primary">
                Check eligibility
              </Link>
              <Link href="/shop" className="btn">
                Browse appliances
              </Link>
            </div>
            <p className="small muted" style={{ marginTop: 12 }}>
              Eligibility check is a soft search: it won&apos;t affect your credit score.
            </p>
            <p style={{ marginTop: 16 }}>
              <Link href="/how-we-make-money" className="badge badge-clay">
                Price-match transparency: every price shows when we checked it
              </Link>
            </p>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
              <ApplianceIllustration category="fridges-freezers" />
              <ApplianceIllustration category="washing-machines" />
            </div>
          </div>
        </div>
      </section>

      <TrustStrip />

      <section className="section" aria-labelledby="cat-title">
        <div className="container">
          <h2 id="cat-title">Shop by category</h2>
          <div className="category-tiles">
            {ALL_CATEGORIES.map((c) => (
              <Link key={c} href={`/shop?category=${c}`} className="category-tile">
                <span className="art">
                  <ApplianceIllustration category={c} />
                </span>
                {CATEGORY_LABELS[c]}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-sand" aria-labelledby="featured-title">
        <div className="container">
          <div className="toolbar">
            <h2 id="featured-title" style={{ margin: 0 }}>
              Popular right now
            </h2>
            <Link href="/shop">See all appliances</Link>
          </div>
          <div className="grid grid-4">
            {featured.map((p) => (
              <ProductCard key={p.sku} product={p} />
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="how-title">
        <div className="container">
          <h2 id="how-title">How finance works</h2>
          <ol className="steps">
            <li>
              <h3>Check your eligibility</h3>
              <p>Answer a few questions. It&apos;s a soft search, so it won&apos;t affect your credit score.</p>
            </li>
            <li>
              <h3>Choose your plan</h3>
              <p>Pick a deposit from 0% to 50% and pay over 12 to 48 months. You see the total you&apos;ll pay before you apply.</p>
            </li>
            <li>
              <h3>Apply and we deliver</h3>
              <p>Our lending partner makes the decision. Once you&apos;ve signed, your appliance is delivered to your door.</p>
            </li>
          </ol>
        </div>
      </section>

      <div className="section-sand">
        <HowWeMakeMoney />
      </div>
    </>
  );
}
