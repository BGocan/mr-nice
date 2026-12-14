import type { Metadata } from "next";
import Link from "next/link";
import { IllustrativeNotice } from "@/components/IllustrativeNotice";
import { RepresentativeExample } from "@/components/RepresentativeExample";
import { LENDER } from "@/config/lender";
import { formatPct } from "@/lib/finance/quote";

export const metadata: Metadata = { title: "Finance explained" };

export default function Page() {
  return (
    <div className="container prose section">
      <h1>Finance, in plain English</h1>
      <IllustrativeNotice />
      <h2>What is APR?</h2>
      <p>
        APR (annual percentage rate) is the yearly cost of borrowing, including interest. The higher the APR, the more you pay back. Our
        representative APR is {formatPct(LENDER.representativeAprBps)}: at least half of the people accepted get this rate or lower. Your
        rate could be higher or lower depending on your circumstances.
      </p>
      <RepresentativeExample price={60000} />
      <h2>What does &quot;total payable&quot; mean?</h2>
      <p>It&apos;s everything you&apos;ll pay: your deposit plus all your monthly payments. We always show it next to the monthly figure.</p>
      <h2>Soft search and hard search</h2>
      <ul>
        <li><strong>Soft search</strong> (our eligibility check): only you can see it. It doesn&apos;t affect your credit score.</li>
        <li><strong>Hard search</strong> (when you apply): other lenders can see it. Several in a short time can lower your score.</li>
      </ul>
      <p><Link href="/check-eligibility">Check your eligibility with a soft search</Link></p>
      <h2>Your rights</h2>
      <ul>
        <li><strong>14-day withdrawal:</strong> you can withdraw from the credit agreement within 14 days of signing. You repay what you borrowed, plus any interest for the days you had it.</li>
        <li><strong>Pay early:</strong> you can repay early, in part or in full, and pay less interest.</li>
        <li><strong>Section 75:</strong> for items costing over £100, the lender shares responsibility with us if something goes wrong.</li>
      </ul>
      <h2>If you&apos;re worried about money</h2>
      <p>
        Missing payments could affect your credit score and make it harder to borrow in future. Free, confidential help is available from{" "}
        <a href="https://www.moneyhelper.org.uk/">MoneyHelper</a>, <a href="https://www.stepchange.org/">StepChange</a> and{" "}
        <a href="https://www.nationaldebtline.org/">National Debtline</a>.
      </p>
    </div>
  );
}
