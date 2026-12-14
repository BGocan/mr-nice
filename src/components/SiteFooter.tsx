import Link from "next/link";
import { LENDER } from "@/config/lender";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <p className="logo" style={{ color: "#fff" }}>
              Mr<span>.</span> Nice
            </p>
            <p>Everyday appliances at high-street prices, with finance for real life. No markup, no fees, no commission.</p>
          </div>
          <div>
            <h2>Help</h2>
            <ul>
              <li><Link href="/delivery-and-returns">Delivery and returns</Link></li>
              <li><Link href="/finance-explained">Finance explained</Link></li>
              <li><Link href="/how-we-make-money">How we make money</Link></li>
              <li><Link href="/about/regulatory">Regulatory information and complaints</Link></li>
            </ul>
          </div>
          <div>
            <h2>Free money advice</h2>
            <ul>
              <li><a href="https://www.moneyhelper.org.uk/">MoneyHelper</a></li>
              <li><a href="https://www.stepchange.org/">StepChange Debt Charity</a></li>
              <li><a href="https://www.nationaldebtline.org/">National Debtline</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-legal">
          <p>{LENDER.fcaStatus}</p>
          <p>
            Credit is subject to status and affordability. Finance is provided by {LENDER.name}. Missing payments could affect your credit
            score and make it harder to get credit in future.
          </p>
          <p>Demo site: products, prices and finance terms are placeholders. No real orders, payments or credit searches.</p>
        </div>
      </div>
    </footer>
  );
}
