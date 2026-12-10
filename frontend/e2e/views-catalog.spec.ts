import { expect, test } from "@playwright/test";
import { captureEvidence } from "./evidence";
import globalSetup from "./globalSetup";
import { apiAs, logIn, placeOrder } from "./viewHelpers";

test.beforeEach(() => {
  globalSetup();
});

/** The journeys share one database; leave the seed state behind. */
test.afterAll(() => {
  globalSetup();
});

/** F-05 (AC-52, AC-56): a rejected value shows the server's field message and keeps the input. */
test("F-05: the catalog form shows a field validation error", async ({ page }) => {
  await logIn(page, "operator");
  await page.getByRole("link", { name: "Menu management" }).click();

  await page.getByRole("button", { name: "New item" }).click();
  await page.getByLabel("Name").fill("Iced Lemon Tea");
  await page.getByLabel("Description").fill("Black tea with fresh lemon");
  await page.getByLabel("Price (THB)").fill("0");
  await page.getByLabel("Stock").fill("10");
  await page.getByRole("button", { name: "Save" }).click();

  const alert = page.getByRole("alert");
  await expect(alert.getByRole("listitem")).not.toHaveCount(0);
  await expect(page.getByLabel("Name")).toHaveValue("Iced Lemon Tea");
  await expect(page.getByLabel("Price (THB)")).toHaveValue("0");
  await captureEvidence(page, "F-05-field-validation-error.png");
});

/** F-05 (AC-50): an order keeps the unit price it was placed at after the catalog price changes. */
test("F-05: an older order keeps its unit price after a price edit", async ({ page }) => {
  const customer = await apiAs("customer");
  const order = await placeOrder(customer, "Basil Pork Rice", 1);
  await customer.dispose();

  await logIn(page, "operator");
  await page.getByRole("link", { name: "Menu management" }).click();
  const row = page.locator("tbody tr").filter({ hasText: "Basil Pork Rice" });
  await row.getByRole("button", { name: "Edit" }).click();
  await page.getByLabel("Price (THB)").fill("75.00");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(row).toContainText("฿75.00");
  await page.getByRole("button", { name: "Logout" }).click();

  await logIn(page, "customer");
  const card = page.locator("article").filter({ hasText: "Basil Pork Rice" });
  await expect(card).toContainText("฿75.00");
  await captureEvidence(page, "F-05-menu-new-price.png");

  await page.goto(`/orders/${order.id}`);
  const line = page.locator("tbody tr").filter({ hasText: "Basil Pork Rice" });
  await expect(line).toContainText("฿60.00");
  await expect(line).not.toContainText("฿75.00");
  await captureEvidence(page, "F-05-old-order-keeps-price.png");
});
