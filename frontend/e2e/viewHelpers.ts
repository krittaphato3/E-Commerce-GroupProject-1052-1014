/**
 * Shared steps for the `views-*.spec.ts` journeys: UI login, API setup calls and
 * order dates. Everything runs against the `_test` database.
 */
import {
  expect,
  request as playwrightRequest,
  type APIRequestContext,
  type Page,
} from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { assertTestDatabaseUrl, DEFAULT_TEST_DATABASE_URL } from "./testDatabase";

const apiOrigin =
  process.env.E2E_API_ORIGIN ?? `http://localhost:${process.env.E2E_API_PORT ?? "3100"}`;

type Role = "customer" | "operator";

function credentials(role: Role): { email: string; password: string } {
  const password =
    role === "customer"
      ? process.env.SEED_CUSTOMER_PASSWORD
      : process.env.SEED_OPERATOR_PASSWORD;
  if (!password) {
    throw new Error(
      "SEED_CUSTOMER_PASSWORD and SEED_OPERATOR_PASSWORD must be set (backend/.env is loaded by playwright.config.ts)"
    );
  }
  const email =
    role === "customer"
      ? (process.env.E2E_CUSTOMER_EMAIL ?? "customer1@campusbites.test")
      : (process.env.E2E_OPERATOR_EMAIL ?? "operator1@campusbites.test");
  return { email, password };
}

export async function logIn(page: Page, role: Role): Promise<void> {
  const { email, password } = credentials(role);
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(role === "customer" ? /\/menu$/ : /\/operator\/orders$/);
}

/** A logged-in API context that does not touch the browser session. */
export async function apiAs(role: Role): Promise<APIRequestContext> {
  const context = await playwrightRequest.newContext({ baseURL: apiOrigin });
  const response = await context.post("/api/auth/login", { data: credentials(role) });
  expect(response.status()).toBe(200);
  return context;
}

export async function menuItemId(api: APIRequestContext, name: string): Promise<number> {
  const response = await api.get("/api/menu");
  expect(response.status()).toBe(200);
  const menu = (await response.json()) as { items: Array<{ id: number; name: string }> };
  const item = menu.items.find((entry) => entry.name === name);
  expect(item, `${name} must be seeded`).toBeDefined();
  return item!.id;
}

export async function updateMenuItem(
  operator: APIRequestContext,
  name: string,
  patch: { stockQty?: number; isAvailable?: boolean }
): Promise<void> {
  const id = await menuItemId(operator, name);
  const response = await operator.patch(`/api/menu-items/${id}`, { data: patch });
  expect(response.status()).toBe(200);
}

export interface PlacedOrder {
  id: number;
  orderNumber: string;
  totalSatang: number;
}

export async function placeOrder(
  customer: APIRequestContext,
  itemName: string,
  quantity: number
): Promise<PlacedOrder> {
  const id = await menuItemId(customer, itemName);
  const response = await customer.post("/api/orders", {
    data: { items: [{ menuItemId: id, quantity }] },
  });
  expect(response.status()).toBe(201);
  return ((await response.json()) as { order: PlacedOrder }).order;
}

/** Calls one order action, for example `accept`, `pay` or `cancel`. */
export async function orderAction(
  api: APIRequestContext,
  orderId: number,
  action: string,
  data?: Record<string, unknown>
): Promise<void> {
  const response = await api.post(`/api/orders/${orderId}/${action}`, { data });
  expect(response.status(), `${action} order ${orderId}`).toBe(200);
}

/** The calendar date `daysAgo` days before today in Asia/Bangkok, as YYYY-MM-DD. */
export function bangkokDate(daysAgo: number): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000));
}

/**
 * Moves an order and its history to noon (Bangkok) on an earlier day. The API
 * always stamps the current time, so a multi-day range needs this test-only write.
 */
export async function backdateOrder(orderId: number, daysAgo: number): Promise<void> {
  const url = assertTestDatabaseUrl(
    process.env.TEST_DATABASE_URL || DEFAULT_TEST_DATABASE_URL,
    "write to"
  );
  const prisma = new PrismaClient({ datasources: { db: { url } } });
  const createdAt = new Date(`${bangkokDate(daysAgo)}T12:00:00+07:00`);
  createdAt.setMinutes(orderId);
  try {
    await prisma.order.update({ where: { id: orderId }, data: { createdAt } });
    await prisma.orderStatusHistory.updateMany({ where: { orderId }, data: { createdAt } });
  } finally {
    await prisma.$disconnect();
  }
}
