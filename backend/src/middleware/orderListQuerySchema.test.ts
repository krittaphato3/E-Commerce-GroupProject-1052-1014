import { describe, it, expect } from "vitest";
import { parseOrderListQuery } from "./orderListQuerySchema.js";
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

describe("TEST-107 (unit): orderListQuerySchema strict query parsing (AC-107)", () => {
  it("applies default page=1 and pageSize=20 and ignores empty values", () => {
    const parsed = parseOrderListQuery(
      { status: "", from: "  ", to: "", orderNumber: "", customerName: "", page: "", pageSize: "" },
      { allowCustomerName: true }
    );
    expect(parsed).toEqual({
      status: undefined,
      from: undefined,
      to: undefined,
      fromDate: undefined,
      toExclusiveDate: undefined,
      orderId: undefined,
      customerName: undefined,
      page: 1,
      pageSize: 20,
    });
  });

  it("parses valid filters, trimmed customerName, and Bangkok date boundaries", () => {
    const parsed = parseOrderListQuery(
      {
        status: "ACCEPTED",
        from: "2026-11-10",
        to: "2026-11-10",
        orderNumber: " cb-000012 ",
        customerName: "  Alice  ",
        page: "2",
        pageSize: "50",
      },
      { allowCustomerName: true }
    );

    expect(parsed.status).toBe("ACCEPTED");
    expect(parsed.orderId).toBe(12);
    expect(parsed.customerName).toBe("Alice");
    expect(parsed.page).toBe(2);
    expect(parsed.pageSize).toBe(50);
    expect(parsed.fromDate?.toISOString()).toBe("2026-11-09T17:00:00.000Z");
    expect(parsed.toExclusiveDate?.toISOString()).toBe("2026-11-10T17:00:00.000Z");
  });

  it("rejects invalid status, impossible dates, from > to, bad page/pageSize, repeated and unknown params", () => {
    expectValidationError(() => parseOrderListQuery({ status: "UNKNOWN" }, { allowCustomerName: true }), "status");
    expectValidationError(() => parseOrderListQuery({ from: "2026-02-30" }, { allowCustomerName: true }), "from");
    expectValidationError(() => parseOrderListQuery({ to: "2026-13-01" }, { allowCustomerName: true }), "to");
    expectValidationError(() => parseOrderListQuery({ from: "2026-11-12", to: "2026-11-10" }, { allowCustomerName: true }), "from");
    expectValidationError(() => parseOrderListQuery({ orderNumber: "XX-12" }, { allowCustomerName: true }), "orderNumber");
    expectValidationError(() => parseOrderListQuery({ page: "0" }, { allowCustomerName: true }), "page");
    expectValidationError(() => parseOrderListQuery({ page: "1.5" }, { allowCustomerName: true }), "page");
    expectValidationError(() => parseOrderListQuery({ page: "100001" }, { allowCustomerName: true }), "page");
    expectValidationError(() => parseOrderListQuery({ pageSize: "0" }, { allowCustomerName: true }), "pageSize");
    expectValidationError(() => parseOrderListQuery({ pageSize: "101" }, { allowCustomerName: true }), "pageSize");
    expectValidationError(() => parseOrderListQuery({ status: ["PENDING", "ACCEPTED"] }, { allowCustomerName: true }), "status");
    expectValidationError(() => parseOrderListQuery({ foo: "bar" }, { allowCustomerName: true }), "foo");
    expectValidationError(() => parseOrderListQuery({ customerName: "Alice" }, { allowCustomerName: false }), "customerName");
    expectValidationError(() => parseOrderListQuery({ customerName: "a".repeat(101) }, { allowCustomerName: true }), "customerName");
  });
});
