import { BRAND } from "@/config/brand";
import { isPriceFresh, type Product } from "@/lib/catalogue";

const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" });

export function PriceStamp({ product, long }: { product: Product; long?: boolean }) {
  const fresh = isPriceFresh(product);
  const when = fmt.format(new Date(product.price.checkedAt));
  return (
    <p className={`price-stamp${fresh ? "" : " stale"}`}>
      <span aria-hidden="true">{fresh ? "✓" : "!"}</span>
      {fresh ? (
        <span>
          Price checked {when}
          {long ? ` via ${BRAND.priceSourceLabel} (${product.price.method.toLowerCase()})` : ""}
        </span>
      ) : (
        <span>Price being re-checked: not available to buy right now</span>
      )}
    </p>
  );
}
