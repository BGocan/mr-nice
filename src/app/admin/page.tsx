import type { Metadata } from "next";
import { EconomicsModel } from "./EconomicsModel";
import { BRAND } from "@/config/brand";
import { BUSINESS } from "@/config/business";
import { LENDER } from "@/config/lender";
import { isPriceFresh, listProducts } from "@/lib/catalogue";
import { formatPct } from "@/lib/finance/quote";
import { formatGBP } from "@/lib/money";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function AdminPage() {
  const products = listProducts();
  return (
    <div className="container section" style={{ paddingTop: 32 }}>
      <h1>Admin</h1>
      <p className="muted">Internal only. Nothing here changes what customers pay.</p>

      <h2>Unit economics</h2>
      <EconomicsModel defaults={{ mdrBps: LENDER.merchantFeeBps, cardFeeBps: BUSINESS.cardFeeBps, depositPct: LENDER.defaultDepositPct }} />

      <h2 style={{ marginTop: 48 }}>Current settings</h2>
      <table className="table" style={{ maxWidth: 720 }}>
        <tbody>
          <tr><td>Supplier branding</td><td>{BRAND.supplierBrandingEnabled ? "On" : "Off (high-street price copy)"}</td></tr>
          <tr><td>Lender</td><td>{LENDER.name}{LENDER.illustrative ? " (illustrative rates)" : ""}</td></tr>
          <tr><td>Representative APR</td><td>{formatPct(LENDER.representativeAprBps)}</td></tr>
          <tr><td>Terms</td><td>{LENDER.termsMonths.join(", ")} months</td></tr>
          <tr><td>Deposit</td><td>{LENDER.depositMinPct}% to {LENDER.depositMaxPct}% in {LENDER.depositStepPct}% steps</td></tr>
          <tr><td>Lender MDR</td><td>{formatPct(LENDER.merchantFeeBps)}</td></tr>
          <tr><td>Trade discount</td><td>{formatPct(BUSINESS.tradeDiscountBps)}</td></tr>
          <tr><td>Stale price cut-off</td><td>{BUSINESS.priceMaxAgeHours} hours</td></tr>
        </tbody>
      </table>

      <h2 style={{ marginTop: 48 }}>Price verification log</h2>
      <div style={{ overflowX: "auto" }}>
        <table className="table">
          <thead>
            <tr><th scope="col">SKU</th><th scope="col">Product</th><th scope="col" className="num">List price</th><th scope="col" className="num">Our cost</th><th scope="col">Source</th><th scope="col">Checked</th><th scope="col">Status</th></tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.sku}>
                <td>{p.sku}</td>
                <td>{p.name}</td>
                <td className="num">{formatGBP(p.listPrice)}</td>
                <td className="num">{formatGBP(p.listPrice - Math.round((p.listPrice * BUSINESS.tradeDiscountBps) / 10000))}</td>
                <td>{p.price.source}</td>
                <td>{new Date(p.price.checkedAt).toLocaleString("en-GB", { timeZone: "Europe/London" })}</td>
                <td>{isPriceFresh(p) ? "Fresh" : "Stale: hidden from sale"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
