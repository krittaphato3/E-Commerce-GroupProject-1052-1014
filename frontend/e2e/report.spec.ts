import { expect, test } from "@playwright/test";
import { captureEvidence } from "./evidence";

const customerEmail = process.env.E2E_CUSTOMER_EMAIL ?? "customer1@campusbites.test";
const operatorEmail = process.env.E2E_OPERATOR_EMAIL ?? "operator1@campusbites.test";

test.beforeAll(() => {
  if (!process.env.SEED_CUSTOMER_PASSWORD || !process.env.SEED_OPERATOR_PASSWORD) {
    throw new Error(
      "SEED_CUSTOMER_PASSWORD and SEED_OPERATOR_PASSWORD must be set (backend/.env is loaded by playwright.config.ts)"
    );
  }
});

/** TEST-123: customer places and pays an order; operator opens the sales report and sees it (AC-123). */
test("TEST-123: operator views sales report including a newly paid order", async ({
  page,
  browser,
}) => {
  const customerPassword = process.env.SEED_CUSTOMER_PASSWORD as string;
  const operatorPassword = process.env.SEED_OPERATOR_PASSWORD as string;

  await page.goto("/login");
  await page.getByLabel("Email").fill(customerEmail);
  await page.getByLabel("Password").fill(customerPassword);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/menu$/);

  const basilCard = page.locator("article").filter({ hasText: "Basil Pork Rice" });
  await basilCard.getByRole("button", { name: "Add Basil Pork Rice to cart" }).click();
  await page.getByRole("button", { name: "Place order" }).click();
  await expect(page).toHaveURL(/\/orders\/\d+$/);

  const orderUrl = page.url();
  const orderNumber = (/CB-\d+/.exec(await page.locator("h1").innerText()) ?? [])[0];
  expect(orderNumber).toBeTruthy();

  const operatorContext = await browser.newContext();
  const operatorPage = await operatorContext.newPage();
  try {
    await operatorPage.goto("/login");
    await operatorPage.getByLabel("Email").fill(operatorEmail);
    await operatorPage.getByLabel("Password").fill(operatorPassword);
    await operatorPage.getByRole("button", { name: "Log in" }).click();
    await expect(operatorPage).toHaveURL(/\/operator\/orders$/);

    const row = operatorPage.locator("tbody tr").filter({ hasText: orderNumber });
    await row.getByRole("button", { name: "Accept" }).click();
    await expect(row.getByText("Accepted")).toBeVisible();

    await page.goto(orderUrl);
    await page.getByRole("button", { name: /Pay/i }).click();
    await page.getByRole("button", { name: /Confirm/i }).click();
    await expect(page.getByText("Paid")).toBeVisible();

    await operatorPage.getByRole("link", { name: "Sales report" }).click();
    await expect(operatorPage).toHaveURL(/\/operator\/reports$/);
    await expect(operatorPage.getByText("Basil Pork Rice")).toBeVisible();
    await expect(operatorPage.getByText("฿60.00").first()).toBeVisible();
    await captureEvidence(operatorPage, "F-11-sales-report.png");
  } finally {
    await operatorContext.close();
  }
});
