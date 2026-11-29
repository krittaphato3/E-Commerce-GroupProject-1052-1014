import { describe, it, expect } from "vitest";
import { isOrderable, maxLineQuantity } from "./menuRules.js";

describe("TEST-11: isOrderable availability rule (AC-11, BR-02)", () => {
  const enabledWithStock = { isAvailable: true, stockQty: 5 };

  it("returns true only when the item is enabled and its stock covers the quantity", () => {
    expect(isOrderable(enabledWithStock, 1)).toBe(true);
    expect(isOrderable({ isAvailable: true, stockQty: 0 }, 1)).toBe(false);
    expect(isOrderable({ isAvailable: false, stockQty: 5 }, 1)).toBe(false);
    expect(isOrderable({ isAvailable: false, stockQty: 0 }, 1)).toBe(false);
    expect(isOrderable(enabledWithStock, 6)).toBe(false);
  });

  it("treats the exact stock quantity as orderable and one unit above as not orderable", () => {
    expect(isOrderable(enabledWithStock, 5)).toBe(true);
    expect(isOrderable({ isAvailable: true, stockQty: 1 }, 1)).toBe(true);
    expect(isOrderable({ isAvailable: true, stockQty: 1 }, 2)).toBe(false);
  });

  it("never reports a zero or negative quantity as an orderable line", () => {
    expect(isOrderable(enabledWithStock, 0)).toBe(false);
    expect(isOrderable(enabledWithStock, -1)).toBe(false);
  });
});

describe("TEST-160 (unit): maxLineQuantity = min(5, max(1, floor(stockQty / 2))) (AC-160, BR-01)", () => {
  // The formula only: it gives 1 for stock 0, and callers decide orderability first (DEC-61).
  const contractTable: Array<[number, number]> = [
    [0, 1], [1, 1], [2, 1], [3, 1], [4, 2], [5, 2], [6, 3], [7, 3], [8, 4], [9, 4],
    ...Array.from({ length: 21 }, (_, index): [number, number] => [index + 10, 5]),
  ];

  it.each(contractTable)("TEST-160 (unit): stock %i gives %i", (stockQty, expected) => {
    expect(maxLineQuantity(stockQty)).toBe(expected);
  });
});
