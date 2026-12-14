import type { Metadata } from "next";
import { LENDER } from "@/config/lender";

export const metadata: Metadata = { title: "Regulatory information and complaints" };

export default function Page() {
  return (
    <div className="container prose section">
      <h1>Regulatory information and complaints</h1>
      <div className="callout callout-illustrative" role="note">
        <strong>Placeholder.</strong> Our FCA status and lender details will be confirmed before launch.
      </div>
      <h2>Our status</h2>
      <p>{LENDER.fcaStatus}</p>
      <p>
        We work with one lending partner, {LENDER.name}. We are not independent and we don&apos;t search the whole market. We receive no
        commission or fee from the lender for introducing you.
      </p>
      <h2>Complaints</h2>
      <p>
        If you&apos;re unhappy, contact us at [complaints@PLACEHOLDER] and we&apos;ll respond within 8 weeks. If you&apos;re not happy with our
        response, you can refer your complaint to the{" "}
        <a href="https://www.financial-ombudsman.org.uk/">Financial Ombudsman Service</a> free of charge.
      </p>
      <h2>Company details</h2>
      <p>Mr. Nice Ltd [PLACEHOLDER], registered in England and Wales, company number [000000], registered office [address].</p>
    </div>
  );
}
