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
