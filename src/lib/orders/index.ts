import { getProduct, isPriceFresh } from "../catalogue";
import type { Product } from "../catalogue/types";
import { BUSINESS } from "../config";
import { MockFinanceProvider, type FinanceProvider, type FinanceResult } from "../finance";
import { assertLedgerInvariants, buildSaleEntries, computeEconomics, type LedgerEntry, type UnitEconomics } from "../ledger";
import { applyBps, type Pence } from "../money";
import { customerPrice, CUSTOMER_FEES } from "../pricing/customerPrice";
import { MockSupplier, supplierCost, type PurchaseOrder, type SupplierAdapter } from "../supplier";

export type OrderStatus =
  | "created"
  | "awaiting_finance"
  | "finance_declined"
  | "finance_referred"
  | "approved"
  | "ordered_from_supplier"
  | "delivered"
  | "settled"
  | "cancelled"
  | "returned"
  | "refunded";

/** Allowed transitions. Stock is only bought after payment is secured. */
export const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  created: ["awaiting_finance", "approved", "cancelled"],
  awaiting_finance: ["approved", "finance_declined", "finance_referred", "cancelled"],
  finance_referred: ["approved", "finance_declined", "cancelled"],
  finance_declined: ["cancelled"],
  approved: ["ordered_from_supplier", "cancelled"],
  ordered_from_supplier: ["delivered", "cancelled"],
  delivered: ["settled", "returned"],
  settled: ["returned"],
  returned: ["refunded"],
  refunded: [],
  cancelled: [],
};

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

export interface CheckoutInput {
  lines: { sku: string; quantity: number }[];
  paymentMethod: "finance" | "card";
  customer: { firstName: string; lastName: string; email: string; postcode: string; address: string };
}

export interface OrderLine {
  sku: string;
  name: string;
  quantity: number;
  unitPrice: Pence;
}

export interface Order {
  id: string;
  createdAt: string;
  status: OrderStatus;
  history: OrderStatus[];
  paymentMethod: "finance" | "card";
  lines: OrderLine[];
  /** What the customer pays. Always the sum of list prices. */
  total: Pence;
  customerFees: Pence;
  finance?: FinanceResult;
  purchaseOrder?: PurchaseOrder;
  /** Internal only: never shown to the customer. */
  ledger?: LedgerEntry[];
  economics?: UnitEconomics;
}

export class CheckoutError extends Error {}

function newOrderId(): string {
  return `MN-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

function advance(order: Order, to: OrderStatus) {
  if (!canTransition(order.status, to)) throw new Error(`Illegal transition ${order.status} -> ${to}`);
  order.status = to;
  order.history.push(to);
}

/**
 * Runs a demo checkout end to end: re-prices from the catalogue (client prices
 * are ignored), applies for finance if chosen, and only on approval places the
 * supplier order and books the ledger. Delivery and settlement are simulated
 * immediately so the economics can be shown.
 */
export async function checkout(
  input: CheckoutInput,
  deps: { finance?: FinanceProvider; supplier?: SupplierAdapter; now?: Date } = {},
): Promise<Order> {
  const finance = deps.finance ?? new MockFinanceProvider();
  const supplier = deps.supplier ?? new MockSupplier();
  const now = deps.now ?? new Date();

  if (!input.lines.length) throw new CheckoutError("Your basket is empty.");

  const resolved: { product: Product; quantity: number }[] = input.lines.map(({ sku, quantity }) => {
    const product = getProduct(sku, now);
    if (!product) throw new CheckoutError(`Unknown product ${sku}.`);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 5) throw new CheckoutError(`Invalid quantity for ${sku}.`);
    if (!isPriceFresh(product, now)) throw new CheckoutError(`${product.name} is temporarily unavailable while we confirm its price.`);
    return { product, quantity };
  });

  const lines: OrderLine[] = resolved.map(({ product, quantity }) => ({
    sku: product.sku,
    name: product.name,
    quantity,
    unitPrice: customerPrice(product),
  }));
  const total = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0) + CUSTOMER_FEES;
  const listPriceTotal = resolved.reduce((s, r) => s + r.product.listPrice * r.quantity, 0);

  const id = newOrderId();
  const order: Order = {
    id,
    createdAt: now.toISOString(),
    status: "created",
    history: ["created"],
    paymentMethod: input.paymentMethod,
    lines,
    total,
    customerFees: CUSTOMER_FEES,
  };

  let fee: Pence;
  if (input.paymentMethod === "finance") {
    advance(order, "awaiting_finance");
    order.finance = await finance.apply({
      orderId: id,
      amount: total,
      applicant: { firstName: input.customer.firstName, lastName: input.customer.lastName, email: input.customer.email, postcode: input.customer.postcode },
    });
    if (order.finance.decision === "declined") {
      advance(order, "finance_declined");
      return order;
    }
    if (order.finance.decision === "referred") {
      advance(order, "finance_referred");
      return order;
    }
    advance(order, "approved");
    fee = (await finance.settle(order.finance.applicationId, total)).merchantFee;
  } else {
    // Demo only: no card is charged.
    advance(order, "approved");
    fee = applyBps(total, BUSINESS.cardFeeBps);
  }

  order.purchaseOrder = await supplier.placeOrder({ orderId: id, lines: resolved, deliverTo: input.customer.address });
  advance(order, "ordered_from_supplier");
  advance(order, "delivered");
  advance(order, "settled");

  const supplierTotal = resolved.reduce((s, r) => s + supplierCost(r.product) * r.quantity, 0);
  order.ledger = buildSaleEntries({ customerTotal: total, supplierTotal, paymentMethod: input.paymentMethod, fee });
  assertLedgerInvariants(order.ledger, listPriceTotal);
  order.economics = computeEconomics(order.ledger);
  return order;
}
