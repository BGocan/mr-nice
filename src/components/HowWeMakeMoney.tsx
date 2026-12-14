import Link from "next/link";
import { BRAND } from "@/config/brand";

export function HowWeMakeMoney({ showLink = true }: { showLink?: boolean }) {
  const supplier = BRAND.supplierBrandingEnabled ? BRAND.supplierName : "our supplier";
  return (
    <section className="section" aria-labelledby="money-title">
      <div className="container">
        <h2 id="money-title">How we make money</h2>
        <p className="prose muted">
          Simple: {supplier} gives us a 10% trade discount. That discount is our
          margin. It comes off what we pay, never on top of what you pay.
        </p>
        <div className="money-flow">
          <div className="money-box">
            <p className="muted small">You pay</p>
            <p className="big num">£600</p>
            <p className="small">The {BRAND.priceLabel}. Nothing added.</p>
          </div>
          <div className="arrow" aria-hidden="true">→</div>
          <div className="money-box">
            <p className="muted small">We pay {supplier}</p>
            <p className="big num">£540</p>
            <p className="small">List price minus their 10% trade discount.</p>
          </div>
          <div className="arrow" aria-hidden="true">→</div>
          <div className="money-box">
            <p className="muted small">We keep</p>
            <p className="big num">£50</p>
            <p className="small">After £10 VAT to HMRC. This pays for delivery problems, returns and running Mr. Nice.</p>
          </div>
        </div>
        {showLink && (
          <p style={{ marginTop: 24 }}>
            <Link href="/how-we-make-money">Read the full breakdown</Link>
          </p>
        )}
      </div>
    </section>
  );
}
