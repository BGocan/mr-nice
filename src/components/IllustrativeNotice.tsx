import { LENDER } from "@/config/lender";

export function IllustrativeNotice() {
  if (!LENDER.illustrative) return null;
  return (
    <div className="callout callout-illustrative" role="note">
      <strong>Illustrative example – subject to status.</strong> These rates are placeholders while we finalise our lending
      partner. They are not an offer of credit. Your actual rate depends on your circumstances and is set by the lender.
    </div>
  );
}
