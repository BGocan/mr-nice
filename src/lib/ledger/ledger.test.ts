import { describe, expect, it } from "vitest";
import { assertLedgerInvariants, buildSaleEntries, computeEconomics, modelEconomics } from ".";

describe("ledger", () => {
  it("£600 order fully financed, 3% MDR: £50 margin, £32 contribution", () => {
    const entries = buildSaleEntries({ customerTotal: 60000, supplierTotal: 54000, deposit: 0, financeFee: 1800, cardFee: 0 });
    const e = computeEconomics(entries);
    expect(e.revenueNet).toBe(50000);
    expect(e.supplierCostNet).toBe(45000);
    expect(e.grossMarginNet).toBe(5000);
    expect(e.contribution).toBe(3200);
    expect(e.netVatPayable).toBe(1000);
    expect(e.cashReceived).toBe(58200);
  });

  it("deposit plus credit equals the list price, and settlement is never extra revenue", () => {
    const entries = buildSaleEntries({ customerTotal: 60000, supplierTotal: 54000, deposit: 6000, financeFee: 1620, cardFee: 90 });
    expect(computeEconomics(entries).customerPaid).toBe(60000);
    expect(() => assertLedgerInvariants(entries, 60000)).not.toThrow();
  });

  it("rejects a sale above the list price", () => {
    const entries = buildSaleEntries({ customerTotal: 61000, supplierTotal: 54000, deposit: 61000, financeFee: 0, cardFee: 0 });
    expect(() => assertLedgerInvariants(entries, 60000)).toThrow(/no markup/);
  });
});

describe("economics model", () => {
  const base = { price: 60000, financedPct: 100, depositPct: 0, mdrBps: 300, cardFeeBps: 150, deliveryCost: 0, returnRatePct: 0, returnCost: 0, cac: 0 };

  it("matches the simple ledger case", () => {
    const r = modelEconomics(base);
    expect(r.grossMarginNet).toBe(5000);
    expect(r.contribution).toBe(3200);
  });

  it("break-even MDR is ~8.33% with no other costs", () => {
    expect(modelEconomics(base).breakEvenMdrBps).toBe(833);
  });

  it("returns, delivery and CAC reduce contribution", () => {
    const r = modelEconomics({ ...base, deliveryCost: 1200, returnRatePct: 8, returnCost: 6000, cac: 1500 });
    // 5000 - 1800 MDR - 1000 delivery ex VAT - 480 returns - 1500 CAC
    expect(r.contribution).toBe(220);
  });
});
