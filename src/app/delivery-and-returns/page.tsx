import type { Metadata } from "next";

export const metadata: Metadata = { title: "Delivery and returns" };

export default function Page() {
  return (
    <div className="container prose section">
      <h1>Delivery and returns</h1>
      <div className="callout callout-illustrative" role="note">
        <strong>Placeholder terms.</strong> Final delivery and returns terms will be confirmed with our supplier and reviewed before launch.
      </div>
      <h2>Delivery</h2>
      <ul>
        <li>Large appliances are delivered by our supplier&apos;s delivery team. You&apos;ll choose a date at checkout.</li>
        <li>We don&apos;t charge you for standard delivery.</li>
        <li>Installation and taking away your old appliance: [PLACEHOLDER, charged at the supplier&apos;s own price with no markup, or included].</li>
      </ul>
      <h2>Changed your mind</h2>
      <p>
        You can cancel within 14 days of delivery for any reason (Consumer Contracts Regulations 2013). We&apos;ll arrange collection and
        refund you within 14 days of getting the item back. Large items must be unused and, where possible, in their packaging.
      </p>
      <h2>If something&apos;s wrong</h2>
      <p>Under the Consumer Rights Act 2015, goods must be of satisfactory quality, fit for purpose and as described.</p>
      <ul>
        <li><strong>Within 30 days:</strong> you can reject a faulty item for a full refund.</li>
        <li><strong>After 30 days, within 6 months:</strong> we&apos;ll repair or replace it. If that doesn&apos;t work, you can have a refund.</li>
        <li><strong>After 6 months:</strong> you still have rights for up to 6 years. The manufacturer&apos;s guarantee may also help.</li>
      </ul>
      <h2>If you bought on finance</h2>
      <p>
        If you return an item, we&apos;ll tell the lender and your finance agreement will be cancelled or reduced. You won&apos;t pay
        interest on an item you&apos;ve returned.
      </p>
      <h2>Recycling your old appliance</h2>
      <p>We&apos;ll offer to take back your old electrical item when we deliver a new one of the same type (WEEE Regulations 2013).</p>
    </div>
  );
}
