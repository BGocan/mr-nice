import type { Product } from "../catalogue/types";
import type { Pence } from "../money";

/**
 * The ONLY function that decides what a customer pays for a product.
 *
 * Rule: the customer pays the supplier's current list price. No markup, no
 * fees, no finance uplift. It deliberately takes no discount, fee or margin
 * input, so there is nothing that could be added on top.
 */
export function customerPrice(product: Product): Pence {
  return product.listPrice;
}

/** Fees we charge the customer, by design always zero. */
export const CUSTOMER_FEES: Pence = 0;
