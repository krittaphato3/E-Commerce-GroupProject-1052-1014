import { describe, it, expect, beforeEach, afterAll } from "vitest";
import request from "supertest";
import type { Response as SupertestResponse } from "supertest";
import { OrderStatus, PaymentStatus } from "@prisma/client";
import { app } from "../src/app.js";
import { testPrisma, clearTestDatabase } from "./helpers/testDb.js";
import { seedDatabase } from "../prisma/seed.js";

const CUSTOMER1_EMAIL = "customer1@campusbites.test";
const OPERATOR_EMAIL = "operator1@campusbites.test";
const CUSTOMER_PASSWORD = process.env.SEED_CUSTOMER_PASSWORD ?? "";
const OPERATOR_PASSWORD = process.env.SEED_OPERATOR_PASSWORD ?? "";

function sessionCookie(response: SupertestResponse): string | undefined {
  const raw = response.headers["set-cookie"];
  const cookies = raw ? (Array.isArray(raw) ? raw : [String(raw)]) : [];
  return cookies.find((value) => value.startsWith("cb_session="))?.split(";")[0];
}

async function loginCookie(email: string, password: string): Promise<string> {
  const response = await request(app).post("/api/auth/login").send({ email, password });
  expect(response.status).toBe(200);
  const cookie = sessionCookie(response);
  expect(cookie).toBeDefined();
  return cookie as string;
}

async function createOrderWithLines(
  customerId: number,
  options: {
    status: OrderStatus;
    paymentStatus: PaymentStatus;
    createdAt?: Date;
    lines: Array<{ menuItemId: number; itemName: string; unitPriceSatang: number; quantity: number }>;
  }
) {
  const totalSatang = options.lines.reduce(
    (sum, line) => sum + line.unitPriceSatang * line.quantity,
    0
  );
  return testPrisma.order.create({
    data: {
      customerId,
      status: options.status,
      paymentStatus: options.paymentStatus,
      totalSatang,
      createdAt: options.createdAt ?? new Date("2026-11-10T05:00:00.000Z"),
      items: {
        create: options.lines.map((line) => ({
          menuItemId: line.menuItemId,
          itemName: line.itemName,
          unitPriceSatang: line.unitPriceSatang,
          quantity: line.quantity,
          lineTotalSatang: line.unitPriceSatang * line.quantity,
        })),
      },
    },
  });
}

describe("F-11 Sales summary report (AC-116 to AC-121)", () => {
  beforeEach(async () => {
    await clearTestDatabase(testPrisma);
    await seedDatabase(testPrisma);
  });

  afterAll(async () => {
    await testPrisma.$disconnect();
  });

  it("TEST-116: totals include only PAID orders and exclude UNPAID, REFUNDED, REJECTED, and CANCELLED", async () => {
    const c1 = await testPrisma.user.findUniqueOrThrow({ where: { email: CUSTOMER1_EMAIL } });
    const item = await testPrisma.menuItem.findUniqueOrThrow({ where: { name: "Basil Pork Rice" } });

    await createOrderWithLines(c1.id, {
      status: "ACCEPTED",
      paymentStatus: "PAID",
      lines: [{ menuItemId: item.id, itemName: item.name, unitPriceSatang: 6000, quantity: 2 }],
    });
    await createOrderWithLines(c1.id, {
      status: "COMPLETED",
      paymentStatus: "PAID",
      lines: [{ menuItemId: item.id, itemName: item.name, unitPriceSatang: 6000, quantity: 1 }],
    });
    await createOrderWithLines(c1.id, {
      status: "ACCEPTED",
      paymentStatus: "UNPAID",
      lines: [{ menuItemId: item.id, itemName: item.name, unitPriceSatang: 6000, quantity: 3 }],
    });
    await createOrderWithLines(c1.id, {
      status: "CANCELLED",
      paymentStatus: "REFUNDED",
      lines: [{ menuItemId: item.id, itemName: item.name, unitPriceSatang: 6000, quantity: 4 }],
    });
    await createOrderWithLines(c1.id, {
      status: "REJECTED",
      paymentStatus: "UNPAID",
      lines: [{ menuItemId: item.id, itemName: item.name, unitPriceSatang: 6000, quantity: 1 }],
    });

    const opCookie = await loginCookie(OPERATOR_EMAIL, OPERATOR_PASSWORD);
    const res = await request(app)
      .get("/api/reports/sales?from=2026-11-10&to=2026-11-10")
      .set("Cookie", opCookie);

    expect(res.status).toBe(200);
    expect(res.body.report.totalSalesSatang).toBe(18000);
    expect(res.body.report.salesOrderCount).toBe(2);
  });

  it("TEST-117: counts all orders in range across all 7 statuses including zeros", async () => {
    const c1 = await testPrisma.user.findUniqueOrThrow({ where: { email: CUSTOMER1_EMAIL } });
    const item = await testPrisma.menuItem.findUniqueOrThrow({ where: { name: "Basil Pork Rice" } });

    await createOrderWithLines(c1.id, {
      status: "PENDING",
      paymentStatus: "UNPAID",
      lines: [{ menuItemId: item.id, itemName: item.name, unitPriceSatang: 6000, quantity: 1 }],
    });
    await createOrderWithLines(c1.id, {
      status: "ACCEPTED",
      paymentStatus: "PAID",
      lines: [{ menuItemId: item.id, itemName: item.name, unitPriceSatang: 6000, quantity: 1 }],
    });
    await createOrderWithLines(c1.id, {
      status: "ACCEPTED",
      paymentStatus: "UNPAID",
      lines: [{ menuItemId: item.id, itemName: item.name, unitPriceSatang: 6000, quantity: 1 }],
    });

    const opCookie = await loginCookie(OPERATOR_EMAIL, OPERATOR_PASSWORD);
    const res = await request(app)
      .get("/api/reports/sales?from=2026-11-10&to=2026-11-10")
      .set("Cookie", opCookie);

    expect(res.status).toBe(200);
    expect(res.body.report.orderCountByStatus).toEqual({
      PENDING: 1,
      ACCEPTED: 2,
      REJECTED: 0,
      CANCELLED: 0,
      PREPARING: 0,
      READY: 0,
      COMPLETED: 0,
    });
  });

  it("TEST-118: ranks top 5 sold items by quantity, amount, id using snapshots and ignores catalog edits", async () => {
    const c1 = await testPrisma.user.findUniqueOrThrow({ where: { email: CUSTOMER1_EMAIL } });
    const menuItems = await testPrisma.menuItem.findMany({ orderBy: { id: "asc" }, take: 7 });
    expect(menuItems.length).toBe(7);

    // Item 0: qty 5, sales 25000 (snapshot name updated on second order)
    await createOrderWithLines(c1.id, {
      status: "COMPLETED",
      paymentStatus: "PAID",
      lines: [{ menuItemId: menuItems[0].id, itemName: "Old Name 0", unitPriceSatang: 5000, quantity: 2 }],
    });
    await createOrderWithLines(c1.id, {
      status: "COMPLETED",
      paymentStatus: "PAID",
      lines: [{ menuItemId: menuItems[0].id, itemName: "Newest Name 0", unitPriceSatang: 5000, quantity: 3 }],
    });
    // Item 1 & Item 2: qty tie (4), amount tie break (Item 2 higher amount -> before Item 1)
    await createOrderWithLines(c1.id, {
      status: "COMPLETED",
      paymentStatus: "PAID",
      lines: [
        { menuItemId: menuItems[1].id, itemName: menuItems[1].name, unitPriceSatang: 1000, quantity: 4 },
        { menuItemId: menuItems[2].id, itemName: menuItems[2].name, unitPriceSatang: 2000, quantity: 4 },
      ],
    });
    // Item 3 & Item 4: qty tie (2) and amount tie (4000) -> id asc (Item 3 before Item 4)
    await createOrderWithLines(c1.id, {
      status: "COMPLETED",
      paymentStatus: "PAID",
      lines: [
        { menuItemId: menuItems[4].id, itemName: menuItems[4].name, unitPriceSatang: 2000, quantity: 2 },
        { menuItemId: menuItems[3].id, itemName: menuItems[3].name, unitPriceSatang: 2000, quantity: 2 },
      ],
    });
    // Item 5: 6th item (qty 1) -> excluded by limit 5
    await createOrderWithLines(c1.id, {
      status: "COMPLETED",
      paymentStatus: "PAID",
      lines: [{ menuItemId: menuItems[5].id, itemName: menuItems[5].name, unitPriceSatang: 1000, quantity: 1 }],
    });
    // Item 6: UNPAID order -> excluded from topItems
    await createOrderWithLines(c1.id, {
      status: "ACCEPTED",
      paymentStatus: "UNPAID",
      lines: [{ menuItemId: menuItems[6].id, itemName: menuItems[6].name, unitPriceSatang: 9000, quantity: 10 }],
    });

    // Mutate catalog price and name after orders
    await testPrisma.menuItem.update({
      where: { id: menuItems[0].id },
      data: { name: "Changed Catalog Name", priceSatang: 99999 },
    });

    const opCookie = await loginCookie(OPERATOR_EMAIL, OPERATOR_PASSWORD);
    const res = await request(app)
      .get("/api/reports/sales?from=2026-11-10&to=2026-11-10")
      .set("Cookie", opCookie);

    expect(res.status).toBe(200);
    expect(res.body.report.topItems).toEqual([
      { menuItemId: menuItems[0].id, itemName: "Newest Name 0", quantity: 5, salesSatang: 25000 },
      { menuItemId: menuItems[2].id, itemName: menuItems[2].name, quantity: 4, salesSatang: 8000 },
      { menuItemId: menuItems[1].id, itemName: menuItems[1].name, quantity: 4, salesSatang: 4000 },
      { menuItemId: menuItems[3].id, itemName: menuItems[3].name, quantity: 2, salesSatang: 4000 },
      { menuItemId: menuItems[4].id, itemName: menuItems[4].name, quantity: 2, salesSatang: 4000 },
    ]);
  });

  it("TEST-119: enforces inclusive Asia/Bangkok date boundaries and rejects invalid queries with 400", async () => {
    const c1 = await testPrisma.user.findUniqueOrThrow({ where: { email: CUSTOMER1_EMAIL } });
    const item = await testPrisma.menuItem.findUniqueOrThrow({ where: { name: "Basil Pork Rice" } });

    await createOrderWithLines(c1.id, {
      status: "COMPLETED",
      paymentStatus: "PAID",
      createdAt: new Date("2026-11-09T16:59:59.999Z"),
      lines: [{ menuItemId: item.id, itemName: item.name, unitPriceSatang: 5000, quantity: 1 }],
    });
    await createOrderWithLines(c1.id, {
      status: "COMPLETED",
      paymentStatus: "PAID",
      createdAt: new Date("2026-11-09T17:00:00.000Z"),
      lines: [{ menuItemId: item.id, itemName: item.name, unitPriceSatang: 6000, quantity: 1 }],
    });
    await createOrderWithLines(c1.id, {
      status: "COMPLETED",
      paymentStatus: "PAID",
      createdAt: new Date("2026-11-10T16:59:59.999Z"),
      lines: [{ menuItemId: item.id, itemName: item.name, unitPriceSatang: 7000, quantity: 1 }],
    });
    await createOrderWithLines(c1.id, {
      status: "COMPLETED",
      paymentStatus: "PAID",
      createdAt: new Date("2026-11-10T17:00:00.000Z"),
      lines: [{ menuItemId: item.id, itemName: item.name, unitPriceSatang: 8000, quantity: 1 }],
    });

    const opCookie = await loginCookie(OPERATOR_EMAIL, OPERATOR_PASSWORD);
    const res = await request(app)
      .get("/api/reports/sales?from=2026-11-10&to=2026-11-10")
      .set("Cookie", opCookie);
    expect(res.status).toBe(200);
    expect(res.body.report.totalSalesSatang).toBe(13000);
    expect(res.body.report.salesOrderCount).toBe(2);

    const bad = await request(app)
      .get("/api/reports/sales?from=2026-11-12&to=2026-11-10")
      .set("Cookie", opCookie);
    expect(bad.status).toBe(400);
    expect(bad.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("TEST-120: returns zeros and empty topItems when no orders exist in range", async () => {
    const opCookie = await loginCookie(OPERATOR_EMAIL, OPERATOR_PASSWORD);
    const res = await request(app)
      .get("/api/reports/sales?from=2026-11-01&to=2026-11-02")
      .set("Cookie", opCookie);

    expect(res.status).toBe(200);
    expect(res.body.report).toEqual({
      from: "2026-11-01",
      to: "2026-11-02",
      totalSalesSatang: 0,
      salesOrderCount: 0,
      orderCountByStatus: {
        PENDING: 0,
        ACCEPTED: 0,
        REJECTED: 0,
        CANCELLED: 0,
        PREPARING: 0,
        READY: 0,
        COMPLETED: 0,
      },
      topItems: [],
    });
  });

  it("TEST-121: returns 403 for customer and 401 for anonymous with no report data", async () => {
    const c1Cookie = await loginCookie(CUSTOMER1_EMAIL, CUSTOMER_PASSWORD);

    const asCustomer = await request(app)
      .get("/api/reports/sales?from=2026-11-10&to=2026-11-10")
      .set("Cookie", c1Cookie);
    expect(asCustomer.status).toBe(403);
    expect(Object.keys(asCustomer.body)).toEqual(["error"]);

    const asAnon = await request(app).get("/api/reports/sales?from=2026-11-10&to=2026-11-10");
    expect(asAnon.status).toBe(401);
    expect(Object.keys(asAnon.body)).toEqual(["error"]);
  });
});
