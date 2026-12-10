import { expect, test, type Page } from "@playwright/test";
import { captureEvidence } from "./evidence";
import globalSetup from "./globalSetup";

const customerEmail = process.env.E2E_CUSTOMER_EMAIL ?? "customer1@campusbites.test";
const operatorEmail = process.env.E2E_OPERATOR_EMAIL ?? "operator1@campusbites.test";

const ITEM_NAME = "Thai Iced Tea";
/** Both are 200 characters with no space, so the browser has no natural place to break them. */
const PICKUP_NOTE = "PickupNoteWithoutSpaces".repeat(10).slice(0, 200);
const REASON = "RejectionReasonWithoutSpaces".repeat(10).slice(0, 200);

test.use({ viewport: { width: 375, height: 812 } });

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

/** No horizontal page scroll, and the line-item table stays inside its container. */
async function expectNoHorizontalOverflow(page: Page, when: string): Promise<void> {
  const size = await page.evaluate(() => {
    const table = document.querySelector("main table") as HTMLElement;
    const container = document.querySelector("main") as HTMLElement;
    return {
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      tableRight: table.getBoundingClientRect().right,
      containerRight: container.getBoundingClientRect().right,
    };
  });

  expect(size.clientWidth).toBe(375);
  expect(size.scrollWidth, `page width ${when}`).toBeLessThanOrEqual(size.clientWidth);
  expect(size.tableRight, `line-item table right edge ${when}`).toBeLessThanOrEqual(
    size.containerRight
  );
}

/** TEST-147: long unbroken user text wraps on the order detail page (AC-147, FND-01). */
test("TEST-147: a 200-character note and rejection reason cause no horizontal overflow at 375 px", async ({
  page,
}) => {
  expect(PICKUP_NOTE).toHaveLength(200);
  expect(REASON).toHaveLength(200);

  // 1. Customer places an order with the long note and opens it.
  await logIn(page, customerEmail, process.env.SEED_CUSTOMER_PASSWORD as string);
  await page.getByRole("button", { name: `Add ${ITEM_NAME} to cart` }).click();
  await page.getByLabel("Pickup note").fill(PICKUP_NOTE);
  await page.getByRole("button", { name: "Place order" }).click();
  await expect(page).toHaveURL(/\/orders\/\d+$/);
  const orderUrl = page.url();
  const orderNumber = (await page.getByTestId("order-number").textContent())?.trim() ?? "";
  expect(orderNumber).toMatch(/^CB-\d{6}$/);
  await expect(page.getByText(PICKUP_NOTE)).toBeVisible();
  await expectNoHorizontalOverflow(page, "with the pickup note");
  await captureEvidence(page, "R-04-wrap-375px.png");
  await logOut(page);

  // 2. Operator rejects it with the long reason.
  await logIn(page, operatorEmail, process.env.SEED_OPERATOR_PASSWORD as string);
  const row = page.locator("tbody tr").filter({ hasText: orderNumber });
  await row.getByRole("button", { name: "Reject", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: `Reject order ${orderNumber}` });
  await dialog.getByRole("textbox", { name: "Reason" }).fill(REASON);
  await dialog.getByRole("button", { name: "Reject order" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  // 3. The order detail now shows both long texts.
  await page.goto(orderUrl);
  await expect(page.getByText(REASON)).toBeVisible();
  await expect(page.getByText(PICKUP_NOTE)).toBeVisible();
  await expectNoHorizontalOverflow(page, "with the rejection reason");
});
