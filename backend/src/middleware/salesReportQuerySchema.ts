import { AppError } from "./error.js";

const DAY_MS = 86_400_000;
const BANGKOK_OFFSET = "+07:00";
const ALLOWED_KEYS = new Set(["from", "to"]);

export interface SalesReportQuery {
  from: string;
  to: string;
  fromDate: Date;
  toExclusiveDate: Date;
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

function readRequiredDate(query: Record<string, unknown>, field: "from" | "to"): string {
  const raw = query[field];
  if (raw === undefined) {
    throw new AppError(400, "VALIDATION_ERROR", "Invalid query parameter", [
      { field, message: `${field} is required` },
    ]);
  }
  if (typeof raw !== "string") {
    throw new AppError(400, "VALIDATION_ERROR", "Invalid query parameter", [
      { field, message: `${field} must not be repeated` },
    ]);
  }
  const trimmed = raw.trim();
  if (!trimmed || !isRealCalendarDate(trimmed)) {
    throw new AppError(400, "VALIDATION_ERROR", "Invalid query parameter", [
      { field, message: `${field} must be a valid YYYY-MM-DD calendar date` },
    ]);
  }
  return trimmed;
}

/** Parses and validates required inclusive Bangkok calendar date range for sales reports (AC-119). */
export function parseSalesReportQuery(query: Record<string, unknown>): SalesReportQuery {
  for (const key of Object.keys(query)) {
    if (!ALLOWED_KEYS.has(key)) {
      throw new AppError(400, "VALIDATION_ERROR", "Invalid query parameter", [
        { field: key, message: `Unknown query parameter: ${key}` },
      ]);
    }
  }

  const from = readRequiredDate(query, "from");
  const to = readRequiredDate(query, "to");

  if (from > to) {
    throw new AppError(400, "VALIDATION_ERROR", "Invalid query parameter", [
      { field: "from", message: "from must not be after to" },
    ]);
  }

  return {
    from,
    to,
    fromDate: new Date(`${from}T00:00:00.000${BANGKOK_OFFSET}`),
    toExclusiveDate: new Date(
      new Date(`${to}T00:00:00.000${BANGKOK_OFFSET}`).getTime() + DAY_MS
    ),
  };
}
