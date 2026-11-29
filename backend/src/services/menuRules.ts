export interface AvailabilityItem {
  isAvailable: boolean;
  stockQty: number;
}

/**
 * BR-02: one shared availability rule for F-02 (the menu flag) and F-03 (order lines).
 * An item is orderable only when it is enabled and its stock covers the requested quantity.
 */
export function isOrderable(item: AvailabilityItem, quantity: number): boolean {
  return item.isAvailable === true && quantity > 0 && item.stockQty >= quantity;
}

/**
 * BR-01 (CR-01, DEC-58): the maximum quantity of one order line. This is the
 * formula only (it gives 1 for stock 0); callers decide orderability first.
 * The reserving UPDATE in orderService repeats it in SQL (TEST-160 compares them).
 */
export function maxLineQuantity(stockQty: number): number {
  return Math.min(5, Math.max(1, Math.floor(stockQty / 2)));
}
