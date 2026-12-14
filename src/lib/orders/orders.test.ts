import { describe, expect, it } from "vitest";
import { checkout, CheckoutError, canTransition } from ".";

const customer = { firstName: "Sam", lastName: "Smith", email: "sam@example.com", postcode: "M1 1AA", address: "1 Test St, Manchester" };

describe("checkout", () => {
  it("financed order: customer pays list price, supplier ordered only after approval", async () => {
    const order = await checkout({ lines: [{ sku: "TV-3001", quantity: 1 }], paymentMethod: "finance", customer });
    expect(order.total).toBe(42900);
    expect(order.customerFees).toBe(0);
    expect(order.status).toBe("settled");
    expect(order.purchaseOrder?.total).toBe(38610);
    expect(order.history.indexOf("approved")).toBeLessThan(order.history.indexOf("ordered_from_supplier"));
  });

  it("deposit plus credit equals the list price; MDR is charged only on the credit", async () => {
    const order = await checkout({ lines: [{ sku: "TV-3001", quantity: 1 }], paymentMethod: "finance", depositPct: 20, termMonths: 24, customer });
    expect(order.total).toBe(42900);
    expect(order.quote?.deposit).toBe(8580);
    expect(order.quote?.credit).toBe(34320);
    const mdr = order.ledger?.find((e) => e.type === "finance_merchant_fee")?.amount;
    expect(mdr).toBe(Math.round(34320 * 0.03));
  });

  it("rejects deposits and terms the lender doesn't offer", async () => {
    await expect(checkout({ lines: [{ sku: "TV-3001", quantity: 1 }], paymentMethod: "finance", depositPct: 7, customer })).rejects.toBeInstanceOf(CheckoutError);
    await expect(checkout({ lines: [{ sku: "TV-3001", quantity: 1 }], paymentMethod: "finance", termMonths: 60, customer })).rejects.toBeInstanceOf(CheckoutError);
  });

  it("declined finance places no supplier order", async () => {
    const order = await checkout({ lines: [{ sku: "TV-3001", quantity: 1 }], paymentMethod: "finance", customer: { ...customer, lastName: "Decline" } });
    expect(order.status).toBe("finance_declined");
    expect(order.purchaseOrder).toBeUndefined();
    expect(order.ledger).toBeUndefined();
  });

  it("refuses products whose price is stale", async () => {
    await expect(checkout({ lines: [{ sku: "WM-2003", quantity: 1 }], paymentMethod: "card", customer })).rejects.toBeInstanceOf(CheckoutError);
  });

  it("does not allow buying stock before payment is approved", () => {
    expect(canTransition("created", "ordered_from_supplier")).toBe(false);
    expect(canTransition("awaiting_finance", "ordered_from_supplier")).toBe(false);
  });
});
