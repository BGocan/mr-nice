import { describe, expect, it } from "vitest";
import { depositOptions, MockEligibilityProvider, quote } from ".";

describe("finance quote", () => {
  it("matches the design doc example: £600, £60 deposit, 36 months, 39.9% APR", () => {
    const q = quote({ price: 60000, depositPct: 10, termMonths: 36, aprBps: 3990 });
    expect(q.deposit).toBe(6000);
    expect(q.credit).toBe(54000);
    expect(q.monthly).toBe(2414);
    expect(q.totalPayable).toBe(92904); // deposit + 36 x rounded monthly
    expect(q.interestRateBps).toBe(3405);
  });

  it("never changes the cash price", () => {
    for (const depositPct of depositOptions()) {
      expect(quote({ price: 42900, depositPct, termMonths: 24 }).cashPrice).toBe(42900);
    }
  });

  it("offers deposits from 0% to 50% in 5% steps", () => {
    expect(depositOptions()).toEqual([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50]);
  });

  it("a 0% APR costs nothing extra", () => {
    const q = quote({ price: 60000, depositPct: 0, termMonths: 12, aprBps: 0 });
    expect(q.totalPayable).toBe(60000);
  });
});

describe("mock eligibility (soft search)", () => {
  const base = { firstName: "Sam", lastName: "Smith", dateOfBirth: "1990-01-01", postcode: "M1 1AA", employmentStatus: "employed" as const, amount: 60000 };
  const p = new MockEligibilityProvider();

  it("is always a soft search", async () => {
    expect((await p.check({ ...base, monthlyIncome: 200000, monthlyOutgoings: 100000 })).searchType).toBe("soft");
  });
  it("likely with plenty of spare income", async () => {
    expect((await p.check({ ...base, monthlyIncome: 200000, monthlyOutgoings: 100000 })).outcome).toBe("likely");
  });
  it("unlikely when outgoings exceed income", async () => {
    expect((await p.check({ ...base, monthlyIncome: 100000, monthlyOutgoings: 120000 })).outcome).toBe("unlikely");
  });
});
