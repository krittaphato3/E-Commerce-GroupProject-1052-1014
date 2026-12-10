import { expect, test, type Page } from "@playwright/test";
import { captureEvidence } from "./evidence";
import globalSetup from "./globalSetup";
import { apiAs, logIn, updateMenuItem } from "./viewHelpers";

const ITEM = "Basil Pork Rice";
const OTHER_ITEM = "Thai Iced Tea";

test.beforeEach(() => {
  globalSetup();
});

/** The journeys share one database; leave the seed state behind. */
test.afterAll(() => {
  globalSetup();
});

async function setItem(name: string, patch: { stockQty?: number; isAvailable?: boolean }) {
  const operator = await apiAs("operator");
  try {
    await updateMenuItem(operator, name, patch);
  } finally {
    await operator.dispose();
  }
}

function card(page: Page, name: string) {
  return page.locator("article").filter({ hasText: name });
}

function cartLine(page: Page, name: string) {
  return page.getByRole("region", { name: "Cart" }).getByRole("listitem").filter({ hasText: name });
}

/** CR-01 (AC-155): the steppers stop at the item's maxOrderQuantity (stock 8 gives 4). */
test("CR-01: the quantity selector stops at maxOrderQuantity", async ({ page }) => {
  await setItem(ITEM, { stockQty: 8 });
  await logIn(page, "customer");

  const increase = card(page, ITEM).getByRole("button", {
    name: `Increase menu quantity for ${ITEM}`,
  });
  for (let click = 0; click < 3; click += 1) {
    await increase.click();
  }
  await expect(increase).toBeDisabled();
  await card(page, ITEM).getByRole("button", { name: `Add ${ITEM} to cart` }).click();
  await expect(
    cartLine(page, ITEM).getByRole("button", { name: `Increase quantity in cart for ${ITEM}` })
  ).toBeDisabled();
  await captureEvidence(page, "F-03-cr01-selector-at-maximum.png");
});

/** CR-01 (AC-159): after 409 QUANTITY_LIMIT_EXCEEDED only the named line is lowered. */
test("CR-01: QUANTITY_LIMIT_EXCEEDED lowers the named line and keeps the rest", async ({
  page,
}) => {
  await logIn(page, "customer");

  const increase = card(page, ITEM).getByRole("button", {
    name: `Increase menu quantity for ${ITEM}`,
  });
  for (let click = 0; click < 4; click += 1) {
    await increase.click();
  }
  await card(page, ITEM).getByRole("button", { name: `Add ${ITEM} to cart` }).click();
  await card(page, OTHER_ITEM).getByRole("button", { name: `Add ${OTHER_ITEM} to cart` }).click();
  await page.getByLabel("Pickup note").fill("Pickup at 12:30");
  await expect(cartLine(page, ITEM).getByText("5", { exact: true })).toBeVisible();

  // The stock drops after the cart was filled: 5 is still in stock, but the maximum is now 3.
  await setItem(ITEM, { stockQty: 6 });
  await page.getByRole("button", { name: "Place order" }).click();

  await expect(page.getByRole("alert")).toHaveText(
    `You can order at most 3 of ${ITEM} in one order.`
  );
  await expect(page).toHaveURL(/\/menu$/);
  await expect(cartLine(page, ITEM).getByText("3", { exact: true })).toBeVisible();
  await expect(cartLine(page, OTHER_ITEM).getByText("1", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Pickup note")).toHaveValue("Pickup at 12:30");
  await expect(card(page, ITEM)).toContainText("6 left");
  await captureEvidence(page, "F-03-cr01-limit-exceeded-alert.png");
});

/** CR-01 (F-02 revision 1.4): a disabled or sold-out item has maximum 0 and cannot be selected. */
test("CR-01: disabled and sold-out items cannot be selected", async ({ page }) => {
  // Disabled while it still has stock; Chicken Sandwich is seeded enabled with stock 0.
  await setItem("Fried Rice with Egg", { isAvailable: false });
  await logIn(page, "customer");

  for (const name of ["Fried Rice with Egg", "Chicken Sandwich"]) {
    await expect(card(page, name).getByText("Sold out", { exact: true })).toBeVisible();
    await expect(
      card(page, name).getByRole("button", { name: `Increase menu quantity for ${name}` })
    ).toBeDisabled();
    await expect(
      card(page, name).getByRole("button", { name: `Add ${name} to cart` })
    ).toBeDisabled();
  }
  await captureEvidence(page, "F-02-cr01-unavailable-items.png");
});
