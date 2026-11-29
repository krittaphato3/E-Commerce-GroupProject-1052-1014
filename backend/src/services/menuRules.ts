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
 * CR-01 RED STUB, not the new rule. It keeps the behaviour before CR-01 (a line
 * can be at most 10 and at most the stock) so that the red tests fail on an
 * assertion and not on a missing export. Nothing in production code calls it.
 */
export function maxLineQuantity(stockQty: number): number {
  return Math.min(10, Math.max(0, stockQty));
}
