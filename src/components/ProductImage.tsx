import type { Product } from "@/lib/catalogue/types";
import { ApplianceIllustration } from "./ApplianceIllustration";

/** Shows the official image when a SKU has one, otherwise the neutral illustration. */
export function ProductImage({ product }: { product: Product }) {
  if (product.imageUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={product.imageUrl} alt={product.name} loading="lazy" />;
  }
  return <ApplianceIllustration category={product.category} />;
}
