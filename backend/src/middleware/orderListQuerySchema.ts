import type { OrderStatus } from "@prisma/client";
import { z } from "zod";
import { parseOrderNumberQuery } from "../services/orderRules.js";
import { AppError } from "./error.js";

const ORDER_STATUS_VALUES = [
  "PENDING",
  "ACCEPTED",
  "REJECTED",
  "CANCELLED",
  "PREPARING",
  "READY",
  "COMPLETED",
] as const;

const DAY_MS = 86_400_000;
const BANGKOK_OFFSET = "+07:00";

export interface OrderListQuery {
  status?: OrderStatus;
  from?: string;
  to?: string;
  fromDate?: Date;
  toExclusiveDate?: Date;
  orderId?: number;
  customerName?: string;
  page: number;
  pageSize: number;
}

function isRealCalendarDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() + 1 === month &&
    date.getUTCDate() === day
  );
}

function parseIntInRange(value: string, min: number, max: number): number | null {
  if (!/^\d+$/.test(value)) return null;
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < min || parsed > max) return null;
  return parsed;
}

function normalizeQueryObject(
  query: Record<string, unknown>,
  allowedKeys: ReadonlySet<string>
): Record<string, string | undefined> {
  const normalized: Record<string, string | undefined> = {};

  for (const [key, rawValue] of Object.entries(query)) {
    if (!allowedKeys.has(key)) {
      throw new AppError(400, "VALIDATION_ERROR", "Invalid query parameter", [
        { field: key, message: `Unknown query parameter: ${key}` },
      ]);
    }
    if (rawValue === undefined) continue;
    if (typeof rawValue !== "string") {
      throw new AppError(400, "VALIDATION_ERROR", "Invalid query parameter", [
        { field: key, message: `${key} must not be repeated` },
      ]);
    }
    const trimmed = rawValue.trim();
    normalized[key] = trimmed === "" ? undefined : trimmed;
  }

  return normalized;
}

const baseQuerySchema = z.object({
  status: z.enum(ORDER_STATUS_VALUES).optional(),
  from: z
    .string()
    .refine(isRealCalendarDate, { message: "Invalid calendar date (expected YYYY-MM-DD)" })
    .optional(),
  to: z
    .string()
    .refine(isRealCalendarDate, { message: "Invalid calendar date (expected YYYY-MM-DD)" })
    .optional(),
  orderNumber: z.string().optional(),
  customerName: z
    .string()
    .max(100, { message: "Customer name must be at most 100 characters" })
    .optional(),
  page: z.string().optional(),
  pageSize: z.string().optional(),
});

const MINE_KEYS = new Set(["status", "from", "to", "orderNumber", "page", "pageSize"]);
const OPERATOR_KEYS = new Set([...MINE_KEYS, "customerName"]);

/** Parses and strictly validates query parameters for order list endpoints (AC-107). */
export function parseOrderListQuery(
  query: Record<string, unknown>,
  options: { allowCustomerName: boolean }
): OrderListQuery {
  const normalized = normalizeQueryObject(
    query,
    options.allowCustomerName ? OPERATOR_KEYS : MINE_KEYS
  );

  const result = baseQuerySchema.safeParse(normalized);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
    throw new AppError(400, "VALIDATION_ERROR", "Invalid query parameter", details);
  }

  const data = result.data;
  if (data.from && data.to && data.from > data.to) {
    throw new AppError(400, "VALIDATION_ERROR", "Invalid query parameter", [
      { field: "from", message: "from must not be after to" },
    ]);
  }

  let orderId: number | undefined;
  if (data.orderNumber !== undefined) {
    const parsedId = parseOrderNumberQuery(data.orderNumber);
    if (parsedId === null) {
      throw new AppError(400, "VALIDATION_ERROR", "Invalid query parameter", [
        { field: "orderNumber", message: "Invalid order number" },
      ]);
    }
    orderId = parsedId;
  }

  let page = 1;
  if (data.page !== undefined) {
    const parsedPage = parseIntInRange(data.page, 1, 100_000);
    if (parsedPage === null) {
      throw new AppError(400, "VALIDATION_ERROR", "Invalid query parameter", [
        { field: "page", message: "page must be an integer between 1 and 100000" },
      ]);
    }
    page = parsedPage;
  }

  let pageSize = 20;
  if (data.pageSize !== undefined) {
    const parsedSize = parseIntInRange(data.pageSize, 1, 100);
    if (parsedSize === null) {
      throw new AppError(400, "VALIDATION_ERROR", "Invalid query parameter", [
        { field: "pageSize", message: "pageSize must be an integer between 1 and 100" },
      ]);
    }
    pageSize = parsedSize;
  }

  return {
    status: data.status as OrderStatus | undefined,
    from: data.from,
    to: data.to,
    fromDate: data.from ? new Date(`${data.from}T00:00:00.000${BANGKOK_OFFSET}`) : undefined,
    toExclusiveDate: data.to
      ? new Date(new Date(`${data.to}T00:00:00.000${BANGKOK_OFFSET}`).getTime() + DAY_MS)
      : undefined,
    orderId,
    customerName: data.customerName,
    page,
    pageSize,
  };
}
