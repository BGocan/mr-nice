import { BUSINESS } from "@/config/business";
import { applyBps, type Pence } from "../money";
import type { Product } from "../catalogue/types";

/** What Mr. Nice pays the supplier: list price minus the trade discount (VAT inclusive). */
export function supplierCost(product: Product): Pence {
  return product.listPrice - applyBps(product.listPrice, BUSINESS.tradeDiscountBps);
}

export interface PurchaseOrderLine {
  sku: string;
  quantity: number;
  unitCost: Pence;
}

export interface PurchaseOrder {
  reference: string;
  lines: PurchaseOrderLine[];
  total: Pence;
  deliverTo: string;
  status: "placed";
}

export interface SupplierAdapter {
  placeOrder(input: { orderId: string; lines: { product: Product; quantity: number }[]; deliverTo: string }): Promise<PurchaseOrder>;
}

/** MOCK supplier. Records a purchase order but contacts no one. */
export class MockSupplier implements SupplierAdapter {
  async placeOrder({ orderId, lines, deliverTo }: Parameters<SupplierAdapter["placeOrder"]>[0]): Promise<PurchaseOrder> {
    const poLines = lines.map(({ product, quantity }) => ({ sku: product.sku, quantity, unitCost: supplierCost(product) }));
    return {
      reference: `PO-${orderId}`,
      lines: poLines,
      total: poLines.reduce((sum, l) => sum + l.unitCost * l.quantity, 0),
      deliverTo,
      status: "placed",
    };
  }
}
