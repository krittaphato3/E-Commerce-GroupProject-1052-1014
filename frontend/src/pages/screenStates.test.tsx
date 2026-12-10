/** @vitest-environment jsdom */
/**
 * TEST-145 (AC-145, NFR-09): every data screen in the R-04 Part B table shows its
 * loading state, its empty state where applicable, and an error alert whose Retry
 * loads the data again. All strings are the ones written in the contract table.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { Login } from "./Login";
import { Menu } from "./Menu";
import { OperatorMenu } from "./OperatorMenu";
import { OperatorOrders } from "./OperatorOrders";
import { OperatorReports } from "./OperatorReports";
import { OrderDetail } from "./OrderDetail";
import { Orders } from "./Orders";
import { ProtectedRoute } from "../components/ProtectedRoute";
import * as AuthContextModule from "../auth/AuthContext";
import { fetchCurrentUser, login, type User } from "../api/auth";
import { ApiRequestError } from "../api/client";
import { createMenuItem, fetchMenu, updateMenuItem, type MenuItem } from "../api/menu";
import {
  fetchMyOrders,
  fetchOperatorOrders,
  fetchOrder,
  type Order,
  type OperatorOrderSummary,
} from "../api/orders";
import { fetchSalesReport, type SalesReport } from "../api/reports";

vi.mock("../api/auth", () => ({
  fetchCurrentUser: vi.fn(),
  login: vi.fn(),
  logout: vi.fn(),
}));
vi.mock("../api/menu", () => ({
  fetchMenu: vi.fn(),
  createMenuItem: vi.fn(),
  updateMenuItem: vi.fn(),
}));
vi.mock("../api/orders", () => ({
  fetchMyOrders: vi.fn(),
  fetchOperatorOrders: vi.fn(),
  fetchOrder: vi.fn(),
}));
vi.mock("../api/reports", () => ({ fetchSalesReport: vi.fn() }));

const CUSTOMER: User = {
  id: 1,
  email: "customer1@campusbites.test",
  displayName: "Alice Customer",
  role: "CUSTOMER",
};

const MENU_ITEM: MenuItem = {
  id: 1,
  name: "Basil Pork Rice",
  description: "Minced pork with holy basil",
  priceSatang: 6000,
  stockQty: 30,
  isAvailable: true,
  available: true,
  maxOrderQuantity: 5,
};

const ORDER_SUMMARY: OperatorOrderSummary = {
  id: 1,
  orderNumber: "CB-000001",
  status: "PENDING",
  paymentStatus: "UNPAID",
  totalSatang: 6000,
  itemCount: 1,
  createdAt: "2026-11-05T05:00:00.000Z",
  customer: { id: 1, displayName: "Alice Customer" },
};

const ORDER: Order = {
  id: 1,
  orderNumber: "CB-000001",
  status: "PENDING",
  paymentStatus: "UNPAID",
  totalSatang: 6000,
  pickupNote: null,
  items: [
    {
      menuItemId: 1,
      itemName: "Basil Pork Rice",
      unitPriceSatang: 6000,
      quantity: 1,
      lineTotalSatang: 6000,
    },
  ],
  history: [
    {
      fromStatus: null,
      toStatus: "PENDING",
      actorRole: "CUSTOMER",
      createdAt: "2026-11-05T05:00:00.000Z",
      note: null,
    },
  ],
  createdAt: "2026-11-05T05:00:00.000Z",
  updatedAt: "2026-11-05T05:00:00.000Z",
};

function report(pending: number): SalesReport {
  return {
    from: "2026-11-10",
    to: "2026-11-10",
    totalSalesSatang: 0,
    salesOrderCount: 0,
    orderCountByStatus: {
      PENDING: pending,
      ACCEPTED: 0,
      REJECTED: 0,
      CANCELLED: 0,
      PREPARING: 0,
      READY: 0,
      COMPLETED: 0,
    },
    topItems: [],
  };
}

const NEVER = new Promise<never>(() => {});

function mockSignedIn() {
  vi.spyOn(AuthContextModule, "useAuth").mockReturnValue({
    user: CUSTOMER,
    loading: false,
    error: null,
    login: vi.fn(),
    logout: vi.fn(),
  });
}

function renderAt(path: string, element: ReactNode, routePath = path.split("?")[0]) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path={routePath} element={element} />
      </Routes>
    </MemoryRouter>
  );
}

/** The failed load must be announced as an alert, and its Retry button must work. */
async function expectAlertThenRetry(message: string) {
  const alert = await screen.findByRole("alert");
  expect(alert.textContent).toContain(message);
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
}

beforeEach(() => {
  vi.resetAllMocks();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("TEST-145: /menu", () => {
  beforeEach(mockSignedIn);

  it("TEST-145: /menu shows the loading text while pending", () => {
    vi.mocked(fetchMenu).mockReturnValue(NEVER);
    renderAt("/menu", <Menu />);
    expect(screen.getByText("Loading menu…")).toBeTruthy();
  });

  it("TEST-145: /menu shows the empty text", async () => {
    vi.mocked(fetchMenu).mockResolvedValue({ items: [] });
    renderAt("/menu", <Menu />);
    expect(await screen.findByText("The menu is empty.")).toBeTruthy();
  });

  it("TEST-145: /menu shows an alert and Retry loads the menu again", async () => {
    vi.mocked(fetchMenu)
      .mockRejectedValueOnce(new Error("down"))
      .mockResolvedValueOnce({ items: [MENU_ITEM] });
    renderAt("/menu", <Menu />);
    await expectAlertThenRetry("Could not load the menu. Please try again.");
    expect(await screen.findByText("Basil Pork Rice")).toBeTruthy();
  });
});

describe("TEST-145: /orders", () => {
  it("TEST-145: /orders shows the loading text while pending", () => {
    vi.mocked(fetchMyOrders).mockReturnValue(NEVER);
    renderAt("/orders", <Orders />);
    expect(screen.getByText("Loading…")).toBeTruthy();
  });

  it("TEST-145: /orders shows the empty text", async () => {
    vi.mocked(fetchMyOrders).mockResolvedValue({ orders: [] });
    renderAt("/orders", <Orders />);
    expect(await screen.findByText("You have no orders yet.")).toBeTruthy();
  });

  it("TEST-145: /orders shows the filtered empty text", async () => {
    vi.mocked(fetchMyOrders).mockResolvedValue({ orders: [] });
    renderAt("/orders?status=PENDING", <Orders />);
    expect(await screen.findByText("No orders match these filters.")).toBeTruthy();
  });

  it("TEST-145: /orders shows an alert and Retry loads the orders again", async () => {
    vi.mocked(fetchMyOrders)
      .mockRejectedValueOnce(new Error("down"))
      .mockResolvedValueOnce({ orders: [ORDER_SUMMARY] });
    renderAt("/orders", <Orders />);
    await expectAlertThenRetry("Could not load your orders. Please try again.");
    expect(await screen.findByText("CB-000001")).toBeTruthy();
  });
});

describe("TEST-145: /orders/:id", () => {
  beforeEach(mockSignedIn);

  it("TEST-145: /orders/:id shows the loading text while pending", () => {
    vi.mocked(fetchOrder).mockReturnValue(NEVER);
    renderAt("/orders/1", <OrderDetail />, "/orders/:id");
    expect(screen.getByText("Loading order…")).toBeTruthy();
  });

  it("TEST-145: /orders/:id shows an alert and Retry loads the order again", async () => {
    vi.mocked(fetchOrder)
      .mockRejectedValueOnce(new Error("down"))
      .mockResolvedValueOnce({ order: ORDER });
    renderAt("/orders/1", <OrderDetail />, "/orders/:id");
    await expectAlertThenRetry("Could not load this order. Please try again.");
    expect((await screen.findByTestId("order-number")).textContent).toBe("CB-000001");
  });
});

describe("TEST-145: /operator/orders", () => {
  it("TEST-145: /operator/orders shows the loading text while pending", () => {
    vi.mocked(fetchOperatorOrders).mockReturnValue(NEVER);
    renderAt("/operator/orders", <OperatorOrders />);
    expect(screen.getByText("Loading orders…")).toBeTruthy();
  });

  it("TEST-145: /operator/orders shows the empty text", async () => {
    vi.mocked(fetchOperatorOrders).mockResolvedValue({ orders: [] });
    renderAt("/operator/orders", <OperatorOrders />);
    expect(await screen.findByText("No orders to show.")).toBeTruthy();
  });

  it("TEST-145: /operator/orders shows the filtered empty text", async () => {
    vi.mocked(fetchOperatorOrders).mockResolvedValue({ orders: [] });
    renderAt("/operator/orders?orderNumber=CB-000012", <OperatorOrders />);
    expect(await screen.findByText("No orders match these filters.")).toBeTruthy();
  });

  it("TEST-145: /operator/orders shows an alert and Retry loads the orders again", async () => {
    vi.mocked(fetchOperatorOrders)
      .mockRejectedValueOnce(new Error("down"))
      .mockResolvedValueOnce({ orders: [ORDER_SUMMARY] });
    renderAt("/operator/orders", <OperatorOrders />);
    await expectAlertThenRetry("Could not load incoming orders. Please try again.");
    expect(await screen.findByText("CB-000001")).toBeTruthy();
  });

  it("TEST-145: /operator/orders announces the reject reason length error as an alert", async () => {
    vi.mocked(fetchOperatorOrders).mockResolvedValue({ orders: [ORDER_SUMMARY] });
    renderAt("/operator/orders", <OperatorOrders />);
    fireEvent.click(await screen.findByRole("button", { name: "Reject" }));
    const dialog = screen.getByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Reject order" }));
    expect(within(dialog).getByRole("alert").textContent).toBe(
      "Reason must be 5 to 200 characters."
    );
  });
});

describe("TEST-145: /operator/menu", () => {
  it("TEST-145: /operator/menu shows the loading text while pending", () => {
    vi.mocked(fetchMenu).mockReturnValue(NEVER);
    renderAt("/operator/menu", <OperatorMenu />);
    expect(screen.getByText("Loading menu…")).toBeTruthy();
  });

  it("TEST-145: /operator/menu shows the empty text", async () => {
    vi.mocked(fetchMenu).mockResolvedValue({ items: [] });
    renderAt("/operator/menu", <OperatorMenu />);
    expect(await screen.findByText("No menu items yet.")).toBeTruthy();
  });

  it("TEST-145: /operator/menu shows an alert and Retry loads the menu again", async () => {
    vi.mocked(fetchMenu)
      .mockRejectedValueOnce(new Error("down"))
      .mockResolvedValueOnce({ items: [MENU_ITEM] });
    renderAt("/operator/menu", <OperatorMenu />);
    await expectAlertThenRetry("Could not load menu. Please try again.");
    expect(await screen.findByText("Basil Pork Rice")).toBeTruthy();
  });

  it("TEST-145: /operator/menu announces a failed enable or disable as an alert", async () => {
    vi.mocked(fetchMenu).mockResolvedValue({ items: [MENU_ITEM] });
    vi.mocked(updateMenuItem).mockRejectedValue(new Error("down"));
    renderAt("/operator/menu", <OperatorMenu />);
    fireEvent.click(await screen.findByRole("button", { name: "Disable" }));
    expect((await screen.findByRole("alert")).textContent).toBe(
      "Could not update item availability. Please try again."
    );
  });

  it("TEST-145: /operator/menu announces a failed save as an alert", async () => {
    vi.mocked(fetchMenu).mockResolvedValue({ items: [] });
    vi.mocked(createMenuItem).mockRejectedValue(new Error("down"));
    renderAt("/operator/menu", <OperatorMenu />);
    fireEvent.click(await screen.findByRole("button", { name: "New item" }));
    fireEvent.change(screen.getByLabelText("Price (THB)"), { target: { value: "10" } });
    fireEvent.change(screen.getByLabelText("Stock"), { target: { value: "1" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect((await screen.findByRole("alert")).textContent).toBe(
      "Could not save menu item. Please try again."
    );
  });
});

describe("TEST-145: /operator/reports", () => {
  it("TEST-145: /operator/reports shows the loading text while pending", () => {
    vi.mocked(fetchSalesReport).mockReturnValue(NEVER);
    renderAt("/operator/reports", <OperatorReports />);
    expect(screen.getByText("Loading report…")).toBeTruthy();
  });

  it("TEST-145: /operator/reports shows the empty text", async () => {
    vi.mocked(fetchSalesReport).mockResolvedValue({ report: report(0) });
    renderAt("/operator/reports", <OperatorReports />);
    expect(await screen.findByText("No orders in this period.")).toBeTruthy();
  });

  it("TEST-145: /operator/reports shows an alert and Retry loads the report again", async () => {
    vi.mocked(fetchSalesReport)
      .mockRejectedValueOnce(new Error("down"))
      .mockResolvedValueOnce({ report: report(2) });
    renderAt("/operator/reports", <OperatorReports />);
    await expectAlertThenRetry("Could not load sales report. Please try again.");
    expect(await screen.findByText("Orders by status")).toBeTruthy();
  });
});

describe("TEST-145: /login", () => {
  function renderLogin() {
    return render(
      <MemoryRouter initialEntries={["/login"]}>
        <AuthContextModule.AuthProvider>
          <Login />
        </AuthContextModule.AuthProvider>
      </MemoryRouter>
    );
  }

  beforeEach(() => {
    vi.mocked(fetchCurrentUser).mockRejectedValue(
      new ApiRequestError(401, "UNAUTHENTICATED", "Authentication required")
    );
  });

  it("TEST-145: /login shows Logging in… while submitting", () => {
    vi.mocked(login).mockReturnValue(NEVER);
    renderLogin();
    fireEvent.click(screen.getByRole("button", { name: "Log in" }));
    const button = screen.getByRole("button", { name: "Logging in…" }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
  });

  it("TEST-145: /login shows an alert with the message when logging in fails", async () => {
    vi.mocked(login).mockRejectedValue(
      new ApiRequestError(401, "INVALID_CREDENTIALS", "Invalid email or password.")
    );
    renderLogin();
    fireEvent.click(screen.getByRole("button", { name: "Log in" }));
    expect((await screen.findByRole("alert")).textContent).toBe("Invalid email or password.");
  });
});

describe("TEST-145: protected route session check", () => {
  function renderProtected() {
    return render(
      <MemoryRouter>
        <AuthContextModule.AuthProvider>
          <ProtectedRoute>
            <p>Protected content</p>
          </ProtectedRoute>
        </AuthContextModule.AuthProvider>
      </MemoryRouter>
    );
  }

  it("TEST-145: the session check shows Loading… while pending", () => {
    vi.mocked(fetchCurrentUser).mockReturnValue(NEVER);
    renderProtected();
    expect(screen.getByText("Loading…")).toBeTruthy();
  });

  it("TEST-145: a failed session check shows an alert asking to refresh", async () => {
    vi.mocked(fetchCurrentUser).mockRejectedValue(new Error("down"));
    renderProtected();
    expect((await screen.findByRole("alert")).textContent).toContain("Please refresh");
  });
});
