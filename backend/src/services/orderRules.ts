export interface PricedLine {
  unitPriceSatang: number;
  quantity: number;
}

/** BR-03: the server computes the total from the snapshotted unit prices. */
export function calculateOrderTotal(lines: PricedLine[]): number {
  return lines.reduce((total, line) => total + line.unitPriceSatang * line.quantity, 0);
}

/** BR-14: order number is "CB-" plus the id padded to six digits. */
export function formatOrderNumber(id: number): string {
  return `CB-${String(id).padStart(6, "0")}`;
}

const MAX_INT32 = 2_147_483_647;

/** Parses "CB-000012" (any case) or digits ("000012", "12") into a positive 32-bit order id. */
export function parseOrderNumberQuery(raw: string): number | null {
  const match = /^(?:cb-)?(\d+)$/i.exec(raw.trim());
  if (!match) {
    return null;
  }

  const parsed = Number(match[1]);
  if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > MAX_INT32) {
    return null;
  }

  return parsed;
}
