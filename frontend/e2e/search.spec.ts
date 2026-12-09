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

/** TEST-115: customer finds their order by number, and operator finds it by customer name and status (AC-115). */
test("TEST-115: customer searches by order number and operator filters by customer name and status", async ({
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

  const orderHeading = await page.locator("h1").innerText();
  const orderNumberMatch = /CB-\d+/.exec(orderHeading);
  expect(orderNumberMatch).not.toBeNull();
  const orderNumber = orderNumberMatch![0];

  await page.goto("/orders");
  await page.getByLabel("Order number").fill(orderNumber);
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByRole("link", { name: orderNumber })).toBeVisible();
  await captureEvidence(page, "F-10-customer-search.png");

  const operatorContext = await browser.newContext();
  const operatorPage = await operatorContext.newPage();
  try {
    await operatorPage.goto("/login");
    await operatorPage.getByLabel("Email").fill(operatorEmail);
    await operatorPage.getByLabel("Password").fill(operatorPassword);
    await operatorPage.getByRole("button", { name: "Log in" }).click();
    await expect(operatorPage).toHaveURL(/\/operator\/orders$/);

    await operatorPage.getByRole("button", { name: "Pending" }).click();
    await operatorPage.getByLabel("Customer name").fill("Alice");
    await operatorPage.getByRole("button", { name: "Search" }).click();
    await expect(operatorPage.getByRole("link", { name: orderNumber })).toBeVisible();
    await captureEvidence(operatorPage, "F-10-operator-search.png");
  } finally {
    await operatorContext.close();
  }
});
