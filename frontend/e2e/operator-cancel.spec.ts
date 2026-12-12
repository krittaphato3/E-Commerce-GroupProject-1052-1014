import { expect, test, type Page } from "@playwright/test";
import { captureEvidence, captureEvidenceLocator } from "./evidence";
import globalSetup from "./globalSetup";

const customerEmail = process.env.E2E_CUSTOMER_EMAIL ?? "customer1@campusbites.test";
const operatorEmail = process.env.E2E_OPERATOR_EMAIL ?? "operator1@campusbites.test";

/** Seeded with one unit, so the menu card itself shows the stock ("1 left" / "Sold out"). */
const ITEM_NAME = "Mango Sticky Rice";

test.beforeAll(() => {
  if (!process.env.SEED_CUSTOMER_PASSWORD || !process.env.SEED_OPERATOR_PASSWORD) {
    throw new Error(
      "SEED_CUSTOMER_PASSWORD and SEED_OPERATOR_PASSWORD must be set (backend/.env is loaded by playwright.config.ts)"
    );
  }
});

/** The journeys share one database; re-seed so this order is not left for later spec files. */
test.afterAll(() => {
  globalSetup();
});

async function logIn(page: Page, email: string, password: string): Promise<void> {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).not.toHaveURL(/\/login$/);
}

async function logOut(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Logout" }).click();
  await expect(page).toHaveURL(/\/login$/);
}

async function menuStock(page: Page): Promise<number> {
  const response = await page.request.get("/api/menu");
  expect(response.status()).toBe(200);
  const menu = (await response.json()) as { items: Array<{ name: string; stockQty: number }> };
  const item = menu.items.find((entry) => entry.name === ITEM_NAME);
  expect(item, `${ITEM_NAME} must be seeded`).toBeDefined();
  return item!.stockQty;
}

/** TEST-135: order, accept, pay, operator cancel, and the customer sees it (AC-135). */
test("TEST-135: an operator cancels a paid order, the customer sees Cancelled and Refunded and the stock comes back", async ({
  page,
}) => {
  const customerPassword = process.env.SEED_CUSTOMER_PASSWORD as string;
  const operatorPassword = process.env.SEED_OPERATOR_PASSWORD as string;

  // 1. Customer places an order.
  await logIn(page, customerEmail, customerPassword);
  const stockBefore = await menuStock(page);
  const card = page.locator("article").filter({ hasText: ITEM_NAME });
  await expect(card.getByText(`${stockBefore} left`)).toBeVisible();
  await captureEvidence(page, "F-12-stock-before.png");
  await card.getByRole("button", { name: `Add ${ITEM_NAME} to cart` }).click();
  await page.getByRole("button", { name: "Place order" }).click();
  await expect(page).toHaveURL(/\/orders\/\d+$/);
  const orderUrl = page.url();
  const orderNumber = (await page.getByTestId("order-number").textContent())?.trim() ?? "";
  expect(orderNumber).toMatch(/^CB-\d{6}$/);
  expect(await menuStock(page)).toBe(stockBefore - 1);
  await page.goto("/menu");
  await expect(card.getByText("Sold out", { exact: true })).toBeVisible();
  await captureEvidence(page, "F-12-stock-reserved.png");
  await logOut(page);

  // 2. Operator accepts it.
  await logIn(page, operatorEmail, operatorPassword);
  const filter = (name: string) =>
    page.getByRole("group", { name: "Status filter" }).getByRole("button", { name, exact: true });
  const row = page.locator("tbody tr").filter({ hasText: orderNumber });
  await row.getByRole("button", { name: "Accept", exact: true }).click();
  await filter("Accepted").click();
  await expect(row.getByText("Awaiting payment")).toBeVisible();
  await expect(row.getByRole("button", { name: "Cancel order", exact: true })).toBeVisible();
  await logOut(page);

  // 3. Customer pays the simulated payment.
  await logIn(page, customerEmail, customerPassword);
  await page.goto(orderUrl);
  await page.getByRole("button", { name: "Pay", exact: true }).click();
  await page.getByRole("button", { name: "Confirm payment" }).click();
  await expect(page.getByText("Paid", { exact: true })).toBeVisible();
  await logOut(page);

  // 4. Operator cancels it: the paid order asks for the refund text first.
  await logIn(page, operatorEmail, operatorPassword);
  await filter("Accepted").click();
  await expect(row.getByText("Paid", { exact: true })).toBeVisible();
  await expect(row.getByRole("button", { name: "Start preparing", exact: true })).toBeVisible();
  await row.getByRole("button", { name: "Cancel order", exact: true }).click();
  await expect(row.getByText("Cancel this order and refund the payment (simulated)?")).toBeVisible();
  await captureEvidence(page, "F-12-cancel-confirm.png");
  await row.getByRole("button", { name: "Yes, cancel", exact: true }).click();

  // The Accepted filter no longer matches, so the order leaves it.
  await expect(row).toHaveCount(0);
  await filter("Cancelled").click();
  await expect(row.getByText("Cancelled", { exact: true })).toBeVisible();
  await expect(row.getByText("Refunded", { exact: true })).toBeVisible();
  await expect(row.getByRole("button")).toHaveCount(0);
  await captureEvidence(page, "F-12-operator-cancelled.png");
  await captureEvidenceLocator(row, "F-12-operator-cancelled-row.png");

  // The operator's order detail shows the same badges and history entry.
  await row.getByRole("link", { name: orderNumber }).click();
  await expect(page.getByText("Cancelled", { exact: true })).toBeVisible();
  await expect(page.getByText("Refunded", { exact: true })).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: "Accepted → Cancelled" })).toBeVisible();
  await captureEvidence(page, "F-12-operator-detail-refunded.png");
  await logOut(page);

  // 5. Customer sees the new badges, the history entry and the restored stock.
  await logIn(page, customerEmail, customerPassword);
  await page.goto(orderUrl);
  await expect(page.getByText("Cancelled", { exact: true })).toBeVisible();
  await expect(page.getByText("Refunded", { exact: true })).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: "Accepted → Cancelled" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Pay", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Cancel order" })).toHaveCount(0);
  await captureEvidence(page, "F-12-customer-refunded.png");

  await page.goto("/menu");
  await expect(card.getByText(`${stockBefore} left`)).toBeVisible();
  expect(await menuStock(page)).toBe(stockBefore);
  await captureEvidence(page, "F-12-stock-after.png");
});
