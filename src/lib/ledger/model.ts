import { BUSINESS } from "@/config/business";
import { applyBps, vatIncluded, type Pence } from "../money";

/**
 * Per-order economics model for the admin calculator. Every input is a cost
 * to Mr. Nice; none of them changes what the customer pays.
 */
export interface ModelInput {
  /** List price, VAT inclusive, pence. */
  price: Pence;
  /** Share of orders paid with finance, 0-100. */
  financedPct: number;
  /** Average deposit on financed orders, % of price. */
  depositPct: number;
  /** Lender merchant fee (MDR) on the credit amount, basis points. */
  mdrBps: number;
  /** Card fee on deposits and pay-in-full orders, basis points. */
  cardFeeBps: number;
  /** Delivery cost per order charged to Mr. Nice by the supplier, pence (0 if included). */
  deliveryCost: Pence;
  /** Share of orders returned or cancelled, 0-100. */
  returnRatePct: number;
  /** Cost per return: collection, restocking, re-delivery, pence. */
  returnCost: Pence;
  /** Customer acquisition cost per order, pence. */
  cac: Pence;
}

export interface ModelLine {
  label: string;
  amount: Pence;
  kind: "revenue" | "cost" | "subtotal" | "total";
}

export interface ModelResult {
  lines: ModelLine[];
  grossMarginNet: Pence;
  contribution: Pence;
  contributionBps: number;
  /** MDR at which contribution reaches zero, basis points (null if never). */
  breakEvenMdrBps: number | null;
}

export function modelEconomics(m: ModelInput): ModelResult {
  const vat = BUSINESS.vatRateBps;
  const supplierGross = m.price - applyBps(m.price, BUSINESS.tradeDiscountBps);
  const revenueNet = m.price - vatIncluded(m.price, vat);
  const supplierNet = supplierGross - vatIncluded(supplierGross, vat);
  const grossMarginNet = revenueNet - supplierNet;

  const financed = m.financedPct / 100;
  const deposit = Math.round((m.price * m.depositPct) / 100);
  const credit = m.price - deposit;
  // Expected fees per order across the finance / pay-in-full mix.
  const mdr = Math.round(financed * applyBps(credit, m.mdrBps));
  const cardBase = financed * deposit + (1 - financed) * m.price;
  const cardFee = Math.round(applyBps(Math.round(cardBase), m.cardFeeBps));
  const returns = Math.round((m.returnRatePct / 100) * m.returnCost);
  // Delivery costs are VAT-inclusive invoices from the supplier; reclaim the VAT.
  const deliveryNet = m.deliveryCost - vatIncluded(m.deliveryCost, vat);

  const contribution = grossMarginNet - mdr - cardFee - deliveryNet - returns - m.cac;
  const otherCosts = cardFee + deliveryNet + returns + m.cac;
  const perMdrBp = financed * credit / 10_000;
  const breakEvenMdrBps = perMdrBp > 0 ? Math.max(0, Math.floor((grossMarginNet - otherCosts) / perMdrBp)) : null;

  return {
    lines: [
      { label: "Customer pays (list price, inc VAT)", amount: m.price, kind: "revenue" },
      { label: "Revenue ex VAT", amount: revenueNet, kind: "revenue" },
      { label: "Supplier cost ex VAT (list − 10%)", amount: -supplierNet, kind: "cost" },
      { label: "Gross margin ex VAT", amount: grossMarginNet, kind: "subtotal" },
      { label: `Lender MDR (on ${m.financedPct}% financed orders)`, amount: -mdr, kind: "cost" },
      { label: "Card fees (deposits and pay-in-full)", amount: -cardFee, kind: "cost" },
      { label: "Delivery cost ex VAT", amount: -deliveryNet, kind: "cost" },
      { label: `Returns allowance (${m.returnRatePct}% of orders)`, amount: -returns, kind: "cost" },
      { label: "Customer acquisition cost", amount: -m.cac, kind: "cost" },
      { label: "Contribution per order", amount: contribution, kind: "total" },
    ],
    grossMarginNet,
    contribution,
    contributionBps: m.price ? Math.round((contribution * 10_000) / m.price) : 0,
    breakEvenMdrBps,
  };
}
