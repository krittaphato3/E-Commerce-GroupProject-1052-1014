import { expect, test } from "@playwright/test";
import { captureEvidence } from "./evidence";
import globalSetup from "./globalSetup";
import {
  apiAs,
  backdateOrder,
  bangkokDate,
  logIn,
  orderAction,
  placeOrder,
  type PlacedOrder,
} from "./viewHelpers";

const RANGE_FROM = bangkokDate(3);
const RANGE_TO = bangkokDate(1);

/** The two accepted orders inside the range, filled in by `createOrdersOverSeveralDays`. */
let acceptedInRange: string[] = [];

/**
 * Six orders. One is accepted but older than the range; five fall on the three
 * days of the range, three of them paid (฿120 + ฿65 + ฿90 = ฿275).
 */
async function createOrdersOverSeveralDays(): Promise<void> {
  const customer = await apiAs("customer");
  const operator = await apiAs("operator");

  async function acceptAndPay(order: PlacedOrder): Promise<void> {
    await orderAction(operator, order.id, "accept");
    await orderAction(customer, order.id, "pay", { amountSatang: order.totalSatang });
  }

  try {
    const older = await placeOrder(customer, "Basil Pork Rice", 1);
    await acceptAndPay(older);
    await backdateOrder(older.id, 10);

    const first = await placeOrder(customer, "Basil Pork Rice", 2);
    await acceptAndPay(first);
    await backdateOrder(first.id, 3);

    const pending = await placeOrder(customer, "Thai Iced Tea", 1);
    await backdateOrder(pending.id, 3);

    const completed = await placeOrder(customer, "Green Curry with Rice", 1);
    await acceptAndPay(completed);
    for (const action of ["start", "ready", "complete"]) {
      await orderAction(operator, completed.id, action);
    }
    await backdateOrder(completed.id, 2);

    const cancelled = await placeOrder(customer, "Fried Rice with Egg", 1);
    await orderAction(customer, cancelled.id, "cancel");
    await backdateOrder(cancelled.id, 2);

    const last = await placeOrder(customer, "Thai Iced Tea", 3);
    await acceptAndPay(last);
    await backdateOrder(last.id, 1);

    acceptedInRange = [first.orderNumber, last.orderNumber];
  } finally {
    await customer.dispose();
    await operator.dispose();
  }
}

/** The journeys share one database; leave the seed state behind. */
test.afterAll(() => {
  globalSetup();
});

test.describe("orders over several days", () => {
  test.beforeAll(async () => {
    globalSetup();
    await createOrdersOverSeveralDays();
  });

  /** F-10 (AC-113): an Operator combines the status filter with a date range. */
  test("F-10: operator filters by status and date range", async ({ page }) => {
    await logIn(page, "operator");
    await page
      .getByRole("group", { name: "Status filter" })
      .getByRole("button", { name: "Accepted", exact: true })
      .click();
    await page.getByLabel("From", { exact: true }).fill(RANGE_FROM);
    await page.getByLabel("To", { exact: true }).fill(RANGE_TO);
    await page.getByRole("button", { name: "Search" }).click();

    await expect(page.locator("tbody tr")).toHaveCount(acceptedInRange.length);
    for (const orderNumber of acceptedInRange) {
      await expect(page.getByRole("link", { name: orderNumber })).toBeVisible();
    }
    await captureEvidence(page, "F-10-operator-status-date-filter.png");
  });

  /** F-10 (AC-114): a Customer combines the status filter with a date range. */
  test("F-10: customer filters by status and date range", async ({ page }) => {
    await logIn(page, "customer");
    await page.goto("/orders");
    await page.getByLabel("Status").selectOption("ACCEPTED");
    await page.getByLabel("From", { exact: true }).fill(RANGE_FROM);
    await page.getByLabel("To", { exact: true }).fill(RANGE_TO);
    await page.getByRole("button", { name: "Search" }).click();

    await expect(page.locator("tbody tr")).toHaveCount(acceptedInRange.length);
    for (const orderNumber of acceptedInRange) {
      await expect(page.getByRole("link", { name: orderNumber })).toBeVisible();
    }
    await captureEvidence(page, "F-10-customer-status-date-filter.png");
  });

  /** F-11 (AC-122): the report for a range, framed beside the order list for the same range. */
  test("F-11: sales report over several days matches the order list", async ({ page }) => {
    await page.setViewportSize({ width: 2400, height: 960 });
    await logIn(page, "operator");

    // Two live views of the app, side by side in one page.
    await page.evaluate(
      ({ listUrl }) => {
        document.body.innerHTML = "";
        document.body.style.cssText = "margin:0;display:flex;background:#000;gap:4px";
        for (const [title, src] of [
          ["Sales report", "/operator/reports"],
          ["Order list", listUrl],
        ]) {
          const frame = document.createElement("iframe");
          frame.title = title;
          frame.src = src;
          frame.style.cssText = "flex:1;height:960px;border:0;background:#fff";
          document.body.appendChild(frame);
        }
      },
      { listUrl: `/operator/orders?status=ALL&from=${RANGE_FROM}&to=${RANGE_TO}` }
    );

    const report = page.frameLocator('iframe[title="Sales report"]');
    await report.getByLabel("From", { exact: true }).fill(RANGE_FROM);
    await report.getByLabel("To", { exact: true }).fill(RANGE_TO);
    await report.getByRole("button", { name: "Show report" }).click();
    await expect(report.getByText("฿275.00")).toBeVisible();
    await expect(report.getByRole("row", { name: "Accepted 2" })).toBeVisible();
    await expect(report.getByRole("row", { name: "Pending 1" })).toBeVisible();
    await expect(report.getByRole("row", { name: "Completed 1" })).toBeVisible();
    await expect(report.getByRole("row", { name: "Cancelled 1" })).toBeVisible();

    const list = page.frameLocator('iframe[title="Order list"]');
    await expect(list.locator("tbody tr")).toHaveCount(5);
    await captureEvidence(page, "F-11-sales-report-with-orders.png");
  });

  /** F-11 (AC-122): a range without orders shows the empty state. */
  test("F-11: an empty range says there are no orders", async ({ page }) => {
    await logIn(page, "operator");
    await page.getByRole("link", { name: "Sales report" }).click();
    await page.getByLabel("From", { exact: true }).fill("2020-01-01");
    await page.getByLabel("To", { exact: true }).fill("2020-01-02");
    await page.getByRole("button", { name: "Show report" }).click();
    await expect(page.getByText("No orders in this period.")).toBeVisible();
    await captureEvidence(page, "F-11-empty-range.png");
  });
});

/** F-10 (AC-113): 21 orders are one more than a page holds. */
test("F-10: the operator list is paginated", async ({ page }) => {
  globalSetup();
  const customer = await apiAs("customer");
  try {
    for (let count = 0; count < 21; count += 1) {
      await placeOrder(customer, "Thai Iced Tea", 1);
    }
  } finally {
    await customer.dispose();
  }

  await logIn(page, "operator");
  await expect(page.getByText("Page 1 of 2")).toBeVisible();
  await expect(page.locator("tbody tr")).toHaveCount(20);
  await expect(page.getByRole("button", { name: "Previous" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Next" })).toBeEnabled();
  await captureEvidence(page, "F-10-operator-pagination.png");
});
