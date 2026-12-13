import { BUSINESS } from "../config";
import { vatIncluded, type Pence } from "../money";

/**
 * Mr. Nice's books for one order, kept apart from customer pricing.
 *
 * Rules:
 *  - Revenue is the customer's list price, nothing more.
 *  - Supplier cost is list minus the trade discount.
 *  - Lender settlement is cash received against the sale, NOT revenue.
 *    The gap between the sale and the settlement is a fee expense.
 */
export type EntryType =
  | "sale" // gross amount the customer agreed to pay (VAT inclusive)
  | "output_vat" // VAT inside the sale, owed to HMRC
  | "supplier_cost" // gross amount owed to the supplier (VAT inclusive)
  | "input_vat" // VAT inside the supplier cost, reclaimable
  | "finance_merchant_fee" // fee withheld by the lender
  | "card_fee" // card processing fee
  | "settlement_received" // cash received from lender or card processor
  | "refund"; // money returned to the customer or lender

export interface LedgerEntry {
  type: EntryType;
  amount: Pence;
  memo: string;
}

export interface UnitEconomics {
  customerPaid: Pence;
  revenueNet: Pence;
  supplierCostNet: Pence;
  grossMarginNet: Pence;
  paymentFees: Pence;
  contribution: Pence;
  netVatPayable: Pence;
  cashReceived: Pence;
  /** contribution as basis points of the customer price */
  contributionBps: number;
}

export function buildSaleEntries(input: {
  customerTotal: Pence;
  supplierTotal: Pence;
  paymentMethod: "finance" | "card";
  fee: Pence;
}): LedgerEntry[] {
  const { customerTotal, supplierTotal, paymentMethod, fee } = input;
  const vat = BUSINESS.vatRateBps;
  return [
    { type: "sale", amount: customerTotal, memo: "Customer sale at supplier list price" },
    { type: "output_vat", amount: vatIncluded(customerTotal, vat), memo: "VAT on sale" },
    { type: "supplier_cost", amount: supplierTotal, memo: "Supplier cost at list minus trade discount" },
    { type: "input_vat", amount: vatIncluded(supplierTotal, vat), memo: "VAT reclaimable on supplier cost" },
    {
      type: paymentMethod === "finance" ? "finance_merchant_fee" : "card_fee",
      amount: fee,
      memo: paymentMethod === "finance" ? "Lender merchant fee (absorbed by Mr. Nice)" : "Card fee (absorbed by Mr. Nice)",
    },
    { type: "settlement_received", amount: customerTotal - fee, memo: paymentMethod === "finance" ? "Lender settlement" : "Card settlement" },
  ];
}

const sum = (entries: LedgerEntry[], type: EntryType) =>
  entries.filter((e) => e.type === type).reduce((s, e) => s + e.amount, 0);

export function computeEconomics(entries: LedgerEntry[]): UnitEconomics {
  const sale = sum(entries, "sale") - sum(entries, "refund");
  const outputVat = sum(entries, "output_vat");
  const supplier = sum(entries, "supplier_cost");
  const inputVat = sum(entries, "input_vat");
  const fees = sum(entries, "finance_merchant_fee") + sum(entries, "card_fee");
  const revenueNet = sale - outputVat;
  const supplierCostNet = supplier - inputVat;
  const grossMarginNet = revenueNet - supplierCostNet;
  const contribution = grossMarginNet - fees;
  return {
    customerPaid: sale,
    revenueNet,
    supplierCostNet,
    grossMarginNet,
    paymentFees: fees,
    contribution,
    netVatPayable: outputVat - inputVat,
    cashReceived: sum(entries, "settlement_received"),
    contributionBps: sale === 0 ? 0 : Math.round((contribution * 10_000) / sale),
  };
}

/**
 * Throws if the books break a business rule. Called on every order.
 */
export function assertLedgerInvariants(entries: LedgerEntry[], listPriceTotal: Pence): void {
  const sale = sum(entries, "sale");
  if (sale !== listPriceTotal) {
    throw new Error(`Sale ${sale} must equal list price total ${listPriceTotal}: no markup allowed`);
  }
  const fees = sum(entries, "finance_merchant_fee") + sum(entries, "card_fee");
  const settled = sum(entries, "settlement_received");
  if (settled + fees !== sale) {
    throw new Error("Settlement plus fees must equal the sale: settlement is never extra revenue");
  }
  if (settled > sale) {
    throw new Error("Settlement can never exceed the sale");
  }
}
