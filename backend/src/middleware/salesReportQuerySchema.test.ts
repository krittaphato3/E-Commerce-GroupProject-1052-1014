import { describe, it, expect } from "vitest";
import { parseSalesReportQuery } from "./salesReportQuerySchema.js";
import { AppError } from "./error.js";

function expectValidationError(fn: () => unknown, expectedField?: string) {
  try {
    fn();
    expect.unreachable("Expected AppError(400, VALIDATION_ERROR)");
  } catch (err) {
    expect(err).toBeInstanceOf(AppError);
    const appErr = err as AppError;
    expect(appErr.statusCode).toBe(400);
    expect(appErr.code).toBe("VALIDATION_ERROR");
    if (expectedField) {
      expect(
        Array.isArray(appErr.details) &&
          appErr.details.some((d: { field?: string }) => d.field === expectedField)
      ).toBe(true);
    }
  }
}

describe("TEST-119 (unit): salesReportQuerySchema (AC-119)", () => {
  it("parses valid inclusive Bangkok calendar date ranges", () => {
    const parsed = parseSalesReportQuery({ from: "2026-11-10", to: "2026-11-10" });
    expect(parsed.from).toBe("2026-11-10");
    expect(parsed.to).toBe("2026-11-10");
    expect(parsed.fromDate.toISOString()).toBe("2026-11-09T17:00:00.000Z");
    expect(parsed.toExclusiveDate.toISOString()).toBe("2026-11-10T17:00:00.000Z");
  });

  it("rejects missing, empty, invalid calendar dates, reversed ranges, repeated and unknown params", () => {
    expectValidationError(() => parseSalesReportQuery({ to: "2026-11-10" }), "from");
    expectValidationError(() => parseSalesReportQuery({ from: "2026-11-10" }), "to");
    expectValidationError(() => parseSalesReportQuery({ from: "", to: "2026-11-10" }), "from");
    expectValidationError(() => parseSalesReportQuery({ from: "2026-02-30", to: "2026-03-01" }), "from");
    expectValidationError(() => parseSalesReportQuery({ from: "2026-11-10", to: "2026-13-01" }), "to");
    expectValidationError(() => parseSalesReportQuery({ from: "2026-11-12", to: "2026-11-10" }), "from");
    expectValidationError(
      () => parseSalesReportQuery({ from: ["2026-11-10", "2026-11-11"], to: "2026-11-12" }),
      "from"
    );
    expectValidationError(
      () => parseSalesReportQuery({ from: "2026-11-10", to: "2026-11-11", extra: "1" }),
      "extra"
    );
  });
});
