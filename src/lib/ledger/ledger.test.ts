import { describe, expect, it } from "vitest";
import { assertLedgerInvariants, buildSaleEntries, computeEconomics } from ".";

describe("ledger", () => {
  it("matches the scoping doc worked example: £600 TV, 3% lender fee", () => {
    const entries = buildSaleEntries({ customerTotal: 60000, supplierTotal: 54000, paymentMethod: "finance", fee: 1800 });
    const e = computeEconomics(entries);
    expect(e.revenueNet).toBe(50000);
    expect(e.supplierCostNet).toBe(45000);
    expect(e.grossMarginNet).toBe(5000);
    expect(e.contribution).toBe(3200);
    expect(e.netVatPayable).toBe(1000);
    expect(e.cashReceived).toBe(58200);
  });

  it("never treats lender settlement as extra revenue", () => {
    const entries = buildSaleEntries({ customerTotal: 60000, supplierTotal: 54000, paymentMethod: "finance", fee: 1800 });
    expect(computeEconomics(entries).customerPaid).toBe(60000);
    expect(() => assertLedgerInvariants(entries, 60000)).not.toThrow();
  });

  it("rejects a sale above the list price", () => {
    const entries = buildSaleEntries({ customerTotal: 61000, supplierTotal: 54000, paymentMethod: "card", fee: 0 });
    expect(() => assertLedgerInvariants(entries, 60000)).toThrow(/no markup/);
  });

  it("shows a loss when a lender subsidy exceeds the margin", () => {
    const entries = buildSaleEntries({ customerTotal: 60000, supplierTotal: 54000, paymentMethod: "finance", fee: 7200 });
    expect(computeEconomics(entries).contribution).toBe(-2200);
  });
});
