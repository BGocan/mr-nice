import type { Metadata } from "next";
import { EligibilityCheck } from "./EligibilityCheck";
import { getProduct } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Check your eligibility" };

export default async function Page({ searchParams }: { searchParams: Promise<{ amount?: string; sku?: string }> }) {
  const sp = await searchParams;
  const product = sp.sku ? getProduct(sp.sku) : undefined;
  const amount = Number(sp.amount) > 0 ? Math.round(Number(sp.amount)) : product?.listPrice ?? 50000;
  return (
    <div className="container">
      <div className="flow">
        <h1>Check your eligibility</h1>
        <p className="lead muted" style={{ fontSize: 19 }}>
          Find out if you&apos;re likely to be accepted before you apply. This is a <strong>soft search</strong>: it won&apos;t affect
          your credit score and other lenders can&apos;t see it.
        </p>
        <EligibilityCheck defaultAmount={amount} productName={product?.name} />
      </div>
    </div>
  );
}
