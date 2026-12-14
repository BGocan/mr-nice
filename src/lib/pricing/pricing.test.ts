import { describe, expect, it } from "vitest";
import { listProducts } from "../catalogue";
import { customerPrice, CUSTOMER_FEES } from "./customerPrice";
import { supplierCost } from "../supplier";

describe("customer pricing", () => {
  it("charges exactly the list price for every product", () => {
    for (const p of listProducts()) expect(customerPrice(p)).toBe(p.listPrice);
  });

  it("charges no customer fees", () => {
    expect(CUSTOMER_FEES).toBe(0);
  });

  it("buys from the supplier at list minus 10%", () => {
    for (const p of listProducts()) expect(supplierCost(p)).toBe(Math.round(p.listPrice * 0.9));
  });
});
