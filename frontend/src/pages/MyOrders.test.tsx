/** @vitest-environment jsdom */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Orders } from "./Orders";
import { fetchMyOrders } from "../api/orders";
import { ApiRequestError } from "../api/client";

vi.mock("../api/orders", () => ({ fetchMyOrders: vi.fn() }));

const mockedFetchMyOrders = vi.mocked(fetchMyOrders);

function renderMyOrders() {
  return render(
    <MemoryRouter initialEntries={["/orders"]}>
      <Orders />
    </MemoryRouter>
  );
}

describe("My orders screen (AC-31)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("TEST-31: shows a loading state while the request is pending", () => {
    mockedFetchMyOrders.mockReturnValue(new Promise(() => {}));

    renderMyOrders();

    expect(screen.getByText("Loading…")).toBeTruthy();
  });

  it("TEST-31: shows the empty state", async () => {
    mockedFetchMyOrders.mockResolvedValue({ orders: [] });

    renderMyOrders();

    expect(await screen.findByText("You have no orders yet.")).toBeTruthy();
  });

  it("TEST-31: shows an error alert when the request fails", async () => {
    mockedFetchMyOrders.mockRejectedValue(new Error("network down"));

    renderMyOrders();

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("Could not load your orders. Please try again.");
  });

  it("TEST-31: renders a table with one row per order", async () => {
    mockedFetchMyOrders.mockResolvedValue({
      orders: [
        {
          id: 2,
          orderNumber: "CB-000002",
          status: "ACCEPTED",
          paymentStatus: "PAID",
          totalSatang: 15000,
          itemCount: 2,
          createdAt: "2026-11-06T05:00:00.000Z",
        },
        {
          id: 1,
          orderNumber: "CB-000001",
          status: "PENDING",
          paymentStatus: "UNPAID",
          totalSatang: 6000,
          itemCount: 1,
          createdAt: "2026-11-05T05:00:00.000Z",
        },
      ],
    });

    renderMyOrders();

    const firstNumber = await screen.findByText("CB-000002");
    expect(firstNumber).toBeTruthy();

    const table = screen.getByRole("table");
    expect(within(table).getAllByRole("row")).toHaveLength(3);
    expect(within(table).getByText("CB-000001")).toBeTruthy();
    expect(within(table).getByText("฿150.00")).toBeTruthy();
    expect(within(table).getByText("฿60.00")).toBeTruthy();
    expect(within(table).getByText("Accepted")).toBeTruthy();
    expect(within(table).getByText("Pending")).toBeTruthy();
  });

  it("TEST-114: filters by status, dates, orderNumber without customerName, paginates, and shows 400 details and filtered empty text", async () => {
    mockedFetchMyOrders.mockResolvedValue({ orders: [], page: 1, pageSize: 20, total: 0 });
    renderMyOrders();

    expect(await screen.findByText("You have no orders yet.")).toBeTruthy();
    expect(screen.queryByLabelText("Customer name")).toBeNull();

    // Typing does not trigger fetch
    fireEvent.change(screen.getByLabelText("Order number"), { target: { value: "CB-000012" } });
    fireEvent.change(screen.getByLabelText("From"), { target: { value: "2026-11-10" } });
    fireEvent.change(screen.getByLabelText("To"), { target: { value: "2026-11-11" } });
    fireEvent.change(screen.getByLabelText("Status"), { target: { value: "ACCEPTED" } });
    expect(mockedFetchMyOrders).toHaveBeenCalledTimes(1);

    // Search applies filters and shows filtered empty text
    mockedFetchMyOrders.mockResolvedValueOnce({ orders: [], page: 1, pageSize: 20, total: 0 });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(await screen.findByText("No orders match these filters.")).toBeTruthy();
    expect(mockedFetchMyOrders).toHaveBeenLastCalledWith({
      status: "ACCEPTED",
      from: "2026-11-10",
      to: "2026-11-11",
      orderNumber: "CB-000012",
    });

    // Pagination: 25 total -> Page 1 of 2, Next enabled, Previous disabled
    mockedFetchMyOrders.mockResolvedValueOnce({
      orders: [
        {
          id: 12,
          orderNumber: "CB-000012",
          status: "ACCEPTED",
          paymentStatus: "PAID",
          totalSatang: 6000,
          itemCount: 1,
          createdAt: "2026-11-10T05:00:00.000Z",
        },
      ],
      page: 1,
      pageSize: 20,
      total: 25,
    });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(await screen.findByText("Page 1 of 2")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Previous" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Next" }) as HTMLButtonElement).disabled).toBe(false);

    mockedFetchMyOrders.mockResolvedValueOnce({ orders: [], page: 2, pageSize: 20, total: 25 });
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(await screen.findByText("Page 2 of 2")).toBeTruthy();

    // 400 validation error shows details and keeps typed values
    mockedFetchMyOrders.mockRejectedValueOnce(
      new ApiRequestError(400, "VALIDATION_ERROR", "Invalid query", [
        { field: "from", message: "from must not be after to" },
      ])
    );
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(await screen.findByText(/from must not be after to/)).toBeTruthy();
    expect((screen.getByLabelText("Order number") as HTMLInputElement).value).toBe("CB-000012");

    // Clear resets fields
    mockedFetchMyOrders.mockResolvedValueOnce({ orders: [], page: 1, pageSize: 20, total: 0 });
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(await screen.findByText("You have no orders yet.")).toBeTruthy();
  });
});
