import { BUSINESS } from "@/config/business";
import { vatIncluded, type Pence } from "../money";

export * from "./model";

/**
 * Mr. Nice's books for one order, kept apart from customer pricing.
 *
 * Rules:
 *  - Revenue is the customer's list price, nothing more (deposit + credit).
 *  - Supplier cost is list minus the trade discount.
 *  - Lender settlement is cash received against the sale, NOT revenue.
 *    The gap between the credit amount and the settlement is a fee expense.
 */
export type EntryType =
  | "sale" // gross amount the customer agreed to pay (VAT inclusive)
  | "output_vat"
  | "supplier_cost" // gross amount owed to the supplier (VAT inclusive)
  | "input_vat"
  | "finance_merchant_fee" // MDR withheld by the lender
  | "card_fee"
  | "deposit_received" // cash from the customer's card
  | "settlement_received" // cash from the lender (credit amount minus MDR)
  | "refund";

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
  /** Paid by card up front. For a pay-in-full order this is the whole total. */
  deposit: Pence;
  /** Fee the lender keeps from the credit amount. */
  financeFee: Pence;
  /** Card fee on the deposit / full payment. */
  cardFee: Pence;
}): LedgerEntry[] {
  const { customerTotal, supplierTotal, deposit, financeFee, cardFee } = input;
  const credit = customerTotal - deposit;
  const vat = BUSINESS.vatRateBps;
  const entries: LedgerEntry[] = [
    { type: "sale", amount: customerTotal, memo: "Customer sale at supplier list price" },
    { type: "output_vat", amount: vatIncluded(customerTotal, vat), memo: "VAT on sale" },
    { type: "supplier_cost", amount: supplierTotal, memo: "Supplier cost at list minus trade discount" },
    { type: "input_vat", amount: vatIncluded(supplierTotal, vat), memo: "VAT reclaimable on supplier cost" },
  ];
  if (deposit > 0) {
    entries.push({ type: "card_fee", amount: cardFee, memo: "Card fee (absorbed by Mr. Nice)" });
    entries.push({ type: "deposit_received", amount: deposit - cardFee, memo: "Card payment received" });
  }
  if (credit > 0) {
    entries.push({ type: "finance_merchant_fee", amount: financeFee, memo: "Lender MDR (absorbed by Mr. Nice)" });
    entries.push({ type: "settlement_received", amount: credit - financeFee, memo: "Lender settlement" });
  }
  return entries;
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
    cashReceived: sum(entries, "settlement_received") + sum(entries, "deposit_received"),
    contributionBps: sale === 0 ? 0 : Math.round((contribution * 10_000) / sale),
  };
}

/** Throws if the books break a business rule. Called on every order. */
export function assertLedgerInvariants(entries: LedgerEntry[], listPriceTotal: Pence): void {
  const sale = sum(entries, "sale");
  if (sale !== listPriceTotal) {
    throw new Error(`Sale ${sale} must equal list price total ${listPriceTotal}: no markup allowed`);
  }
  const fees = sum(entries, "finance_merchant_fee") + sum(entries, "card_fee");
  const cash = sum(entries, "settlement_received") + sum(entries, "deposit_received");
  if (cash + fees !== sale) {
    throw new Error("Cash received plus fees must equal the sale: settlement is never extra revenue");
  }
}
