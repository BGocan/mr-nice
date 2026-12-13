import { Calculator } from "./Calculator";
import { BUSINESS } from "@/lib/config";

export default function EconomicsPage() {
  return (
    <>
      <h1>Unit economics</h1>
      <p>
        Internal tool. See what Mr. Nice keeps on one sale once VAT, the lender&apos;s merchant fee and returns are taken into
        account. The customer price never changes: only our side of the ledger does.
      </p>
      <Calculator defaultFeeBps={BUSINESS.financeMerchantFeeBps} defaultCardFeeBps={BUSINESS.cardFeeBps} />
    </>
  );
}
