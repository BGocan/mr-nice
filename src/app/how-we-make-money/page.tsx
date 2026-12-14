import type { Metadata } from "next";
import { HowWeMakeMoney } from "@/components/HowWeMakeMoney";
import { BRAND } from "@/config/brand";
import { LENDER } from "@/config/lender";

export const metadata: Metadata = { title: "How we make money" };

export default function Page() {
  const supplier = BRAND.supplierBrandingEnabled ? BRAND.supplierName : "our supplier";
  return (
    <>
      <div className="container prose" style={{ paddingTop: 48 }}>
        <h1>How we make money</h1>
        <p className="lead muted" style={{ fontSize: 20 }}>
          You pay {BRAND.samePriceAs}. We make our money from a trade discount, not from you or from your loan.
        </p>
      </div>
      <HowWeMakeMoney showLink={false} />
      <div className="container prose section" style={{ paddingTop: 0 }}>
        <h2>The full breakdown on a £600 appliance</h2>
        <table className="table">
          <tbody>
            <tr><td>You pay (the {BRAND.priceLabel}, including VAT)</td><td className="num">£600.00</td></tr>
            <tr><td>VAT we pass to HMRC on your purchase</td><td className="num">−£100.00</td></tr>
            <tr><td>We pay {supplier} (list price minus 10%, before VAT)</td><td className="num">−£450.00</td></tr>
            <tr className="total"><td>Our gross margin</td><td className="num">£50.00</td></tr>
          </tbody>
        </table>
        <p>
          From that £50 we pay our lending partner&apos;s fee for handling your finance, card fees, the cost of any returns, and the cost of
          running Mr. Nice.
        </p>
        <h2>What we don&apos;t do</h2>
        <ul>
          <li>We don&apos;t add a markup to the price.</li>
          <li>We don&apos;t charge delivery surcharges, card fees or admin fees.</li>
          <li>We don&apos;t take commission from {LENDER.name}, and we don&apos;t earn more if you pay more interest.</li>
          <li>We don&apos;t push you towards a longer term or a bigger loan. A larger deposit or a shorter term means less interest.</li>
        </ul>
      </div>
    </>
  );
}
