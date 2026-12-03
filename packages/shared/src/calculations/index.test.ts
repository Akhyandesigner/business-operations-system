
import { describe, expect, it } from "vitest";
import {
  calculateGoodProduction,
  calculateRejectionRate,
  calculateInventoryBalance,
  calculateLineTotal,
} from "./index";

describe("Business calculations", () => {
  it("calculates good production", () => {
    expect(calculateGoodProduction(1000, 50)).toBe(950);
  });

  it("rejects invalid production quantities", () => {
    expect(() => calculateGoodProduction(100, 120)).toThrow();
    expect(() => calculateGoodProduction(-10, 0)).toThrow();
  });

  it("calculates production rejection rate", () => {
    expect(calculateRejectionRate(1000, 50)).toBe(5);
    expect(calculateRejectionRate(0, 0)).toBe(0);
  });

  it("calculates inventory balance from movements", () => {
    expect(
      calculateInventoryBalance(100, [50, -20, -10]),
    ).toBe(120);
  });

  it("rejects invalid inventory movements", () => {
    expect(() =>
      calculateInventoryBalance(100, [20, Number.NaN]),
    ).toThrow();
  });

  it("calculates transaction line totals", () => {
    expect(calculateLineTotal(10, 2500)).toBe(25000);
  });

  it("rejects negative transaction values", () => {
    expect(() => calculateLineTotal(-2, 1000)).toThrow();
    expect(() => calculateLineTotal(2, -1000)).toThrow();
  });
});
