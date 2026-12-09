/** @vitest-environment jsdom */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { OperatorReports } from "./OperatorReports";
import { fetchSalesReport } from "../api/reports";
import { ApiRequestError } from "../api/client";

vi.mock("../api/reports", () => ({ fetchSalesReport: vi.fn() }));

const mockedFetchSalesReport = vi.mocked(fetchSalesReport);

function renderReports() {
  return render(
    <MemoryRouter initialEntries={["/operator/reports"]}>
      <OperatorReports />
    </MemoryRouter>
  );
}

describe("OperatorReports screen (AC-122)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("TEST-122: renders loading, empty, no-sales, data, 400 validation keeping dates, and 500 retry", async () => {
    mockedFetchSalesReport.mockReturnValueOnce(new Promise(() => {}));
    renderReports();
    expect(screen.getByText("Loading report…")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Show report" }) as HTMLButtonElement).disabled).toBe(
      true
    );
    cleanup();

    // Empty period (all status counts 0)
    mockedFetchSalesReport.mockResolvedValueOnce({
      report: {
        from: "2026-11-10",
        to: "2026-11-10",
        totalSalesSatang: 0,
        salesOrderCount: 0,
        orderCountByStatus: {
          PENDING: 0,
          ACCEPTED: 0,
          REJECTED: 0,
          CANCELLED: 0,
          PREPARING: 0,
          READY: 0,
          COMPLETED: 0,
        },
        topItems: [],
      },
    });
    renderReports();
    expect(await screen.findByText("No orders in this period.")).toBeTruthy();

    // Orders exist, no sales
    mockedFetchSalesReport.mockResolvedValueOnce({
      report: {
        from: "2026-11-10",
        to: "2026-11-10",
        totalSalesSatang: 0,
        salesOrderCount: 0,
        orderCountByStatus: {
          PENDING: 2,
          ACCEPTED: 0,
          REJECTED: 0,
          CANCELLED: 0,
          PREPARING: 0,
          READY: 0,
          COMPLETED: 0,
        },
        topItems: [],
      },
    });
    fireEvent.click(screen.getByRole("button", { name: "Show report" }));
    expect(await screen.findByText("No sales in this period.")).toBeTruthy();
    expect(screen.getByText("฿0.00")).toBeTruthy();

    // Data state
    mockedFetchSalesReport.mockResolvedValueOnce({
      report: {
        from: "2026-11-10",
        to: "2026-11-11",
        totalSalesSatang: 18000,
        salesOrderCount: 2,
        orderCountByStatus: {
          PENDING: 1,
          ACCEPTED: 2,
          REJECTED: 0,
          CANCELLED: 0,
          PREPARING: 0,
          READY: 0,
          COMPLETED: 0,
        },
        topItems: [
          { menuItemId: 1, itemName: "Basil Pork Rice", quantity: 3, salesSatang: 18000 },
        ],
      },
    });
    fireEvent.change(screen.getByLabelText("From"), { target: { value: "2026-11-10" } });
    fireEvent.change(screen.getByLabelText("To"), { target: { value: "2026-11-11" } });
    fireEvent.click(screen.getByRole("button", { name: "Show report" }));
    expect(await screen.findByText("Basil Pork Rice")).toBeTruthy();
    expect(screen.getAllByText("฿180.00").length).toBeGreaterThanOrEqual(1);

    // 400 validation error keeps dates
    mockedFetchSalesReport.mockRejectedValueOnce(
      new ApiRequestError(400, "VALIDATION_ERROR", "Invalid query", [
        { field: "from", message: "from must not be after to" },
      ])
    );
    fireEvent.change(screen.getByLabelText("From"), { target: { value: "2026-11-12" } });
    fireEvent.click(screen.getByRole("button", { name: "Show report" }));
    expect(await screen.findByText(/from must not be after to/)).toBeTruthy();
    expect((screen.getByLabelText("From") as HTMLInputElement).value).toBe("2026-11-12");

    // 500 error shows Retry
    mockedFetchSalesReport.mockRejectedValueOnce(new Error("server down"));
    fireEvent.click(screen.getByRole("button", { name: "Show report" }));
    expect(await screen.findByRole("button", { name: "Retry" })).toBeTruthy();
  });
});
